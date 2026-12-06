// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";
import { assertOwnershipScopes, DATABASE_SCHEMAS } from "./index.js";

const queryAs = async (client: Client, owner: Context, sql: string, params: unknown[] = []) => {
  await client.query("BEGIN");
  try {
    if (owner.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [owner.familyId]);
    }
    if (owner.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [owner.userId]);
    }
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

const ownerColumns = (owner: Context) => [owner.familyId ?? null, owner.userId ?? null];

const insertFolder = async (
  client: Client,
  owner: Context,
  name = "Ideas",
  parentId: string | null = null,
): Promise<string> => {
  const folderId = randomUUID();
  await client.query(
    "INSERT INTO notes.folder (folder_id, parent_id, family_id, user_id, name) VALUES ($1, $2, $3, $4, $5)",
    [folderId, parentId, ...ownerColumns(owner), name],
  );
  return folderId;
};

const insertNote = async (
  client: Client,
  owner: Context,
  fields: { title?: string; folderId?: string | null } = {},
): Promise<string> => {
  const noteId = randomUUID();
  await client.query(
    "INSERT INTO notes.note (note_id, folder_id, family_id, user_id, title) VALUES ($1, $2, $3, $4, $5)",
    [noteId, fields.folderId ?? null, ...ownerColumns(owner), fields.title ?? "A note"],
  );
  return noteId;
};

const seedMembership = (db: TestDatabase, familyId: string, userId: string, isMember: boolean) =>
  db.admin.query(
    "INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, $3)",
    [familyId, userId, isMember],
  );

const countRows = async (client: Client, owner: Context, table: string) => {
  const rows = await queryAs(client, owner, `SELECT count(*)::int AS n FROM notes.${table}`);
  return rows[0]?.n;
};

describe("notes init migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  const userA = randomUUID();
  const userB = randomUUID();
  const familyF = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  it("creates the notes tables and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'notes' ORDER BY table_name",
    );

    expect(rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining(["family_membership", "folder", "note", "note_mention", "note_tag"]),
    );
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("declares family-or-user scope on the owned tables and family scope on the membership", async () => {
    const { rows } = await db.admin.query<{ relname: string; comment: string }>(
      `SELECT c.relname, obj_description(c.oid, 'pg_class') AS comment
         FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE n.nspname = 'notes' AND c.relname IN ('folder', 'note', 'note_tag', 'note_mention', 'family_membership')
        ORDER BY c.relname`,
    );

    expect(rows).toEqual([
      { relname: "family_membership", comment: "offgrid:scope=family" },
      { relname: "folder", comment: "offgrid:scope=family-or-user" },
      { relname: "note", comment: "offgrid:scope=family-or-user" },
      { relname: "note_mention", comment: "offgrid:scope=family-or-user" },
      { relname: "note_tag", comment: "offgrid:scope=family-or-user" },
    ]);
  });

  it("rejects a row with both owners or neither on each owned table", async () => {
    const noteId = randomUUID();
    const tables: Array<[string, string, unknown[]]> = [
      ["folder", "folder_id, name", [randomUUID(), "x"]],
      ["note", "note_id", [noteId]],
    ];

    for (const [table, columns, values] of tables) {
      const placeholders = values.map((_, index) => `$${index + 1}`).join(", ");
      const next = values.length + 1;
      await expect(
        db.migrator.query(
          `INSERT INTO notes.${table} (${columns}, family_id, user_id) VALUES (${placeholders}, $${next}, $${next + 1})`,
          [...values, familyF, userA],
        ),
      ).rejects.toThrow(new RegExp(`${table}_one_owner`));
      await expect(
        db.migrator.query(
          `INSERT INTO notes.${table} (${columns}, family_id, user_id) VALUES (${placeholders}, $${next}, $${next + 1})`,
          [...values, null, null],
        ),
      ).rejects.toThrow(new RegExp(`${table}_one_owner`));
    }
  });

  it("rejects a tag or a mention row with both owners or neither", async () => {
    const noteId = await insertNote(db.admin, { userId: userA });

    for (const [table, columns] of [
      ["note_tag", "note_id, tag"],
      ["note_mention", "note_id, mentioned_user_id"],
    ] as const) {
      const second = table === "note_tag" ? "alpha" : randomUUID();
      await expect(
        db.migrator.query(
          `INSERT INTO notes.${table} (${columns}, family_id, user_id) VALUES ($1, $2, $3, $4)`,
          [noteId, second, familyF, userA],
        ),
      ).rejects.toThrow(new RegExp(`${table}_one_owner`));
      await expect(
        db.migrator.query(
          `INSERT INTO notes.${table} (${columns}, family_id, user_id) VALUES ($1, $2, NULL, NULL)`,
          [noteId, second],
        ),
      ).rejects.toThrow(new RegExp(`${table}_one_owner`));
    }
  });

  it("enforces the title, content, color, version and tag limits", async () => {
    const insertWith = (column: string, value: unknown) =>
      db.admin.query(`INSERT INTO notes.note (note_id, user_id, ${column}) VALUES ($1, $2, $3)`, [
        randomUUID(),
        userA,
        value,
      ]);

    await expect(insertWith("title", "t".repeat(200))).resolves.toBeDefined();
    await expect(insertWith("title", "t".repeat(201))).rejects.toThrow(/note_title_check/);
    await expect(insertWith("content", "c".repeat(200000))).resolves.toBeDefined();
    await expect(insertWith("content", "c".repeat(200001))).rejects.toThrow(/note_content_check/);
    await expect(insertWith("color", "pink")).rejects.toThrow(/note_color_check/);
    await expect(insertWith("color", null)).resolves.toBeDefined();
    await expect(insertWith("version", 0)).rejects.toThrow(/note_version_check/);

    const noteId = await insertNote(db.admin, { userId: userA });
    const insertTag = (tag: string) =>
      db.admin.query("INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, $2, $3)", [
        noteId,
        tag,
        userA,
      ]);
    await expect(insertTag("a".repeat(50))).resolves.toBeDefined();
    await expect(insertTag("a".repeat(51))).rejects.toThrow(/note_tag_tag_check/);
    await expect(insertTag("Upper")).rejects.toThrow(/note_tag_tag_check/);
    await expect(insertTag("has space")).rejects.toThrow(/note_tag_tag_check/);
  });

  it("rejects a folder name that is empty, too long, dotted or holds a slash", async () => {
    for (const name of ["", "n".repeat(256), ".", "..", "a/b", "a\\b"]) {
      await expect(insertFolder(db.admin, { userId: userA }, name)).rejects.toThrow(
        /folder_name_check/,
      );
    }
  });

  it("keeps folder names unique among live siblings of one owner, ignoring case", async () => {
    const parent = await insertFolder(db.admin, { userId: userA }, "Parent");
    await insertFolder(db.admin, { userId: userA }, "Recipes", parent);

    await expect(insertFolder(db.admin, { userId: userA }, "recipes", parent)).rejects.toThrow(
      /folder_name_per_parent_idx/,
    );
    await expect(insertFolder(db.admin, { userId: userA }, "Recipes")).resolves.toBeDefined();
    await expect(insertFolder(db.admin, { userId: userB }, "Recipes", null)).resolves.toBeDefined();

    await db.admin.query(
      "UPDATE notes.folder SET deleted_at = now() WHERE parent_id = $1 AND name = 'Recipes'",
      [parent],
    );
    await expect(
      insertFolder(db.admin, { userId: userA }, "Recipes", parent),
    ).resolves.toBeDefined();
  });

  it("refuses a note, tag, mention or child folder that names an object of another owner", async () => {
    const folderOfA = await insertFolder(db.admin, { userId: userA }, "Of A");
    const noteOfA = await insertNote(db.admin, { userId: userA });

    await expect(insertNote(db.admin, { userId: userB }, { folderId: folderOfA })).rejects.toThrow(
      /foreign key/,
    );
    await expect(insertFolder(db.admin, { userId: userB }, "Child", folderOfA)).rejects.toThrow(
      /foreign key/,
    );
    await expect(
      db.admin.query("INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'x', $2)", [
        noteOfA,
        userB,
      ]),
    ).rejects.toThrow(/foreign key/);
    await expect(
      db.admin.query(
        "INSERT INTO notes.note_mention (note_id, mentioned_user_id, user_id) VALUES ($1, $2, $3)",
        [noteOfA, userB, userB],
      ),
    ).rejects.toThrow(/foreign key/);
  });

  it("refuses to delete a folder that still holds a note, and removes tags and mentions with the note", async () => {
    const folderId = await insertFolder(db.admin, { userId: userA }, "Doomed");
    const noteId = await insertNote(db.admin, { userId: userA }, { folderId });
    await db.admin.query(
      "INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'x', $2)",
      [noteId, userA],
    );
    await db.admin.query(
      "INSERT INTO notes.note_mention (note_id, mentioned_user_id, user_id) VALUES ($1, $2, $3)",
      [noteId, userB, userA],
    );

    await expect(
      db.admin.query("DELETE FROM notes.folder WHERE folder_id = $1", [folderId]),
    ).rejects.toThrow(/foreign key/);

    await db.admin.query("UPDATE notes.note SET folder_id = NULL WHERE note_id = $1", [noteId]);
    await db.admin.query("DELETE FROM notes.folder WHERE folder_id = $1", [folderId]);
    await db.admin.query("DELETE FROM notes.note WHERE note_id = $1", [noteId]);
    const tags = await db.admin.query("SELECT 1 FROM notes.note_tag WHERE note_id = $1", [noteId]);
    const mentions = await db.admin.query("SELECT 1 FROM notes.note_mention WHERE note_id = $1", [
      noteId,
    ]);
    expect(tags.rowCount).toBe(0);
    expect(mentions.rowCount).toBe(0);
  });

  it("shows a personal note and its folder, tags and mentions to the owner only", async () => {
    const owner = randomUUID();
    const other = randomUUID();
    const folderId = await insertFolder(db.admin, { userId: owner }, "Private");
    const noteId = await insertNote(db.admin, { userId: owner }, { folderId });
    await db.admin.query(
      "INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'x', $2)",
      [noteId, owner],
    );
    await db.admin.query(
      "INSERT INTO notes.note_mention (note_id, mentioned_user_id, user_id) VALUES ($1, $2, $3)",
      [noteId, other, owner],
    );

    for (const table of ["folder", "note", "note_tag", "note_mention"]) {
      expect(await countRows(app, { userId: owner }, table)).toBe(1);
      expect(await countRows(app, { userId: other }, table)).toBe(0);
    }
  });

  it("returns nothing from any notes table when no user or family is in context", async () => {
    const owner = randomUUID();
    const noteId = await insertNote(db.admin, { userId: owner });
    await insertNote(db.admin, { familyId: randomUUID() });
    await insertFolder(db.admin, { userId: owner }, "Hidden");
    await db.admin.query(
      "INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'x', $2)",
      [noteId, owner],
    );

    for (const table of ["folder", "note", "note_tag", "note_mention", "family_membership"]) {
      expect(await countRows(app, {}, table)).toBe(0);
    }
  });

  it("refuses to write a note for another user", async () => {
    await expect(
      queryAs(app, { userId: userA }, "INSERT INTO notes.note (note_id, user_id) VALUES ($1, $2)", [
        randomUUID(),
        userB,
      ]),
    ).rejects.toThrow(/row-level security/);
  });

  it("lets a user read only their own membership rows", async () => {
    const familyId = randomUUID();
    const first = randomUUID();
    const second = randomUUID();
    await seedMembership(db, familyId, first, true);
    await seedMembership(db, familyId, second, true);

    const rows = await queryAs(
      app,
      { userId: first },
      "SELECT user_id FROM notes.family_membership",
    );

    expect(rows).toEqual([{ user_id: first }]);
  });

  it("shows a family note and its folder to a member and lets the member write it", async () => {
    const familyId = randomUUID();
    const member = randomUUID();
    await seedMembership(db, familyId, member, true);
    const folderId = await insertFolder(db.admin, { familyId }, "Shared");
    const noteId = await insertNote(db.admin, { familyId }, { folderId });

    expect(await countRows(app, { userId: member }, "folder")).toBe(1);
    expect(await countRows(app, { userId: member }, "note")).toBe(1);
    await expect(
      queryAs(
        app,
        { userId: member },
        "UPDATE notes.note SET title = 'Edited' WHERE note_id = $1 RETURNING title",
        [noteId],
      ),
    ).resolves.toEqual([{ title: "Edited" }]);
    await expect(
      queryAs(
        app,
        { userId: member },
        "INSERT INTO notes.note (note_id, family_id) VALUES ($1, $2)",
        [randomUUID(), familyId],
      ),
    ).resolves.toEqual([]);
  });

  it("shows nothing of a family to a non-member, an ex-member or another family's member", async () => {
    const familyId = randomUUID();
    const otherFamilyId = randomUUID();
    const exMember = randomUUID();
    const outsider = randomUUID();
    const otherMember = randomUUID();
    await seedMembership(db, familyId, exMember, false);
    await seedMembership(db, otherFamilyId, otherMember, true);
    const noteId = await insertNote(db.admin, { familyId });
    await db.admin.query(
      "INSERT INTO notes.note_tag (note_id, tag, family_id) VALUES ($1, 'x', $2)",
      [noteId, familyId],
    );

    for (const userId of [exMember, outsider, otherMember]) {
      for (const table of ["note", "note_tag"]) {
        expect(await countRows(app, { userId }, table)).toBe(0);
      }
    }
    await expect(
      queryAs(
        app,
        { userId: outsider },
        "INSERT INTO notes.note (note_id, family_id) VALUES ($1, $2)",
        [randomUUID(), familyId],
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("does not show a family note to a family member through a personal context", async () => {
    const familyId = randomUUID();
    const member = randomUUID();
    await seedMembership(db, familyId, member, true);
    await insertNote(db.admin, { userId: member }, { title: "Mine" });
    await insertNote(db.admin, { familyId }, { title: "Ours" });

    const titles = await queryAs(
      app,
      { userId: member },
      "SELECT title FROM notes.note WHERE title IN ('Mine', 'Ours') ORDER BY title",
    );

    expect(titles).toEqual([{ title: "Mine" }, { title: "Ours" }]);
  });

  it("returns null-safe membership from is_family_member", async () => {
    const familyId = randomUUID();
    const member = randomUUID();
    const exMember = randomUUID();
    const stranger = randomUUID();
    await seedMembership(db, familyId, member, true);
    await seedMembership(db, familyId, exMember, false);

    const check = async (userId: string) =>
      (
        await queryAs(app, { userId }, "SELECT notes.is_family_member($1) AS is_member", [familyId])
      )[0]?.is_member;

    expect(await check(member)).toBe(true);
    expect(await check(exMember)).toBe(false);
    expect(await check(stranger)).toBe(false);
  });
});
