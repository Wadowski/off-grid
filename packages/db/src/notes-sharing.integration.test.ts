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

describe("notes sharing migration", { timeout: 120_000 }, () => {
  let db: TestDatabase;
  let app: Client;

  beforeAll(async () => {
    db = await startTestDatabase();
    app = await db.connectClient();
  }, 120_000);

  afterAll(async () => {
    await app?.end();
    await db?.stop();
  });

  const insertNote = async (owner: Context, title = "Shared note") => {
    const noteId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.note (note_id, family_id, user_id, title) VALUES ($1, $2, $3, $4)",
      [noteId, owner.familyId ?? null, owner.userId ?? null, title],
    );
    return noteId;
  };

  const insertShare = async (
    noteId: string,
    owner: Context,
    sharedWith: string,
    accessType: "view" | "edit",
  ) => {
    await db.admin.query(
      `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, family_id, user_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        noteId,
        sharedWith,
        accessType,
        owner.userId ?? randomUUID(),
        owner.familyId ?? null,
        owner.userId ?? null,
      ],
    );
  };

  const seedMembership = (familyId: string, userId: string, isMember = true) =>
    db.admin.query(
      "INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, $3)",
      [familyId, userId, isMember],
    );

  const sharedNote = async (accessType: "view" | "edit") => {
    const owner = randomUUID();
    const sharee = randomUUID();
    const noteId = await insertNote({ userId: owner });
    await insertShare(noteId, { userId: owner }, sharee, accessType);
    return { owner, sharee, noteId };
  };

  const updateAs = (userId: string, noteId: string, assignments: string) =>
    queryAs(
      app,
      { userId },
      `UPDATE notes.note SET ${assignments} WHERE note_id = $1 RETURNING note_id`,
      [noteId],
    );

  it("creates the sharing tables and passes assertOwnershipScopes", async () => {
    const { rows } = await db.admin.query<{ table_name: string }>(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'notes'",
    );

    expect(rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining(["note_share", "note_share_counter"]),
    );
    await expect(assertOwnershipScopes(db.migrator, DATABASE_SCHEMAS)).resolves.toBeUndefined();
  });

  it("has exactly one security definer function in the notes schema, owned by the migrator with a pinned search path", async () => {
    const { rows } = await db.admin.query(
      `SELECT p.proname, p.provolatile, pg_get_userbyid(p.proowner) AS owner, p.proconfig,
              p.proacl::text AS acl, pg_get_function_result(p.oid) AS result,
              pg_get_function_identity_arguments(p.oid) AS args,
              has_function_privilege('offgrid_app', p.oid, 'EXECUTE') AS app_can_execute
         FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'notes' AND p.prosecdef`,
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      proname: "can_insert_note_share",
      provolatile: "s",
      owner: "offgrid_migrator",
      result: "boolean",
      args: "p_note_id uuid, p_shared_with_user_id uuid",
      app_can_execute: true,
    });
    expect(rows[0].proconfig).toEqual(["search_path=notes, pg_temp"]);
    expect(rows[0].acl).not.toMatch(/(^|[{,])=X/);
  });

  it("lets a view sharee read the note and their own share, and nothing else", async () => {
    const { sharee, noteId } = await sharedNote("view");
    await insertNote({ userId: randomUUID() }, "Not shared");

    const notes = await queryAs(app, { userId: sharee }, "SELECT note_id FROM notes.note");
    const shares = await queryAs(
      app,
      { userId: sharee },
      "SELECT note_id, access_type FROM notes.note_share",
    );

    expect(notes).toEqual([{ note_id: noteId }]);
    expect(shares).toEqual([{ note_id: noteId, access_type: "view" }]);
  });

  it("shows a sharee the tags of a shared note and none of other notes", async () => {
    const { owner, sharee, noteId } = await sharedNote("view");
    const otherNote = await insertNote({ userId: owner }, "Other");
    await db.admin.query(
      "INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'plan', $3), ($2, 'secret', $3)",
      [noteId, otherNote, owner],
    );

    const tags = await queryAs(app, { userId: sharee }, "SELECT tag FROM notes.note_tag");

    expect(tags).toEqual([{ tag: "plan" }]);
  });

  it("keeps a view sharee from changing, inserting or deleting a note", async () => {
    const { sharee, noteId } = await sharedNote("view");

    expect(await updateAs(sharee, noteId, "title = 'Hijacked'")).toEqual([]);
    await expect(
      queryAs(
        app,
        { userId: sharee },
        "INSERT INTO notes.note (note_id, user_id) VALUES ($1, $2)",
        [randomUUID(), sharee],
      ),
    ).resolves.toEqual([]);
    expect(
      await queryAs(app, { userId: sharee }, "DELETE FROM notes.note WHERE note_id = $1", [noteId]),
    ).toEqual([]);
    const stored = await db.admin.query("SELECT title FROM notes.note WHERE note_id = $1", [
      noteId,
    ]);
    expect(stored.rows).toEqual([{ title: "Shared note" }]);
  });

  it("lets an edit sharee change title, content and color with the version rising by 1", async () => {
    const { sharee, noteId } = await sharedNote("edit");

    const rows = await updateAs(
      sharee,
      noteId,
      "title = 'New title', content = 'New text', color = 'teal', version = version + 1, updated_at = now()",
    );

    expect(rows).toEqual([{ note_id: noteId }]);
    const stored = await db.admin.query(
      "SELECT title, content, color, version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    expect(stored.rows).toEqual([
      { title: "New title", content: "New text", color: "teal", version: 2 },
    ]);
  });

  it("refuses an edit sharee that leaves the version, raises it by more than 1, or touches another column", async () => {
    const { owner, sharee, noteId } = await sharedNote("edit");
    const folderId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'F')",
      [folderId, owner],
    );
    const forbidden = [
      "title = 'x'",
      "title = 'x', version = version + 2",
      "title = 'x', version = version + 1, pinned = true",
      "title = 'x', version = version + 1, archived = true",
      `title = 'x', version = version + 1, folder_id = '${folderId}'`,
      "title = 'x', version = version + 1, deleted_at = now()",
      `title = 'x', version = version + 1, user_id = '${sharee}'`,
      `title = 'x', version = version + 1, user_id = NULL, family_id = '${randomUUID()}'`,
      `title = 'x', version = version + 1, note_id = '${randomUUID()}'`,
      "title = 'x', version = version + 1, created_at = now() - interval '1 day'",
    ];

    for (const assignments of forbidden) {
      await expect(updateAs(sharee, noteId, assignments), assignments).rejects.toThrow(
        /shared editor|row-level security|foreign key/,
      );
    }
    const stored = await db.admin.query(
      "SELECT title, version, pinned, archived, folder_id, deleted_at FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    expect(stored.rows).toEqual([
      {
        title: "Shared note",
        version: 1,
        pinned: false,
        archived: false,
        folder_id: null,
        deleted_at: null,
      },
    ]);
  });

  it("lets the owner change any column without the sharee limits", async () => {
    const { owner, noteId } = await sharedNote("view");

    const rows = await updateAs(
      owner,
      noteId,
      "pinned = true, archived = true, deleted_at = now()",
    );

    expect(rows).toEqual([{ note_id: noteId }]);
  });

  it("hides a trashed note from its sharee and shows it again after a restore", async () => {
    const { owner, sharee, noteId } = await sharedNote("edit");
    const visible = () => queryAs(app, { userId: sharee }, "SELECT note_id FROM notes.note");

    await updateAs(owner, noteId, "deleted_at = now()");
    expect(await visible()).toEqual([]);
    expect(await updateAs(sharee, noteId, "title = 'x', version = version + 2")).toEqual([]);
    await updateAs(owner, noteId, "deleted_at = NULL");

    expect(await visible()).toEqual([{ note_id: noteId }]);
  });

  it("lets only an edit sharee replace the tags of the shared note, and only with the owner of that note", async () => {
    const edit = await sharedNote("edit");
    const view = await sharedNote("view");
    const insertTag = (
      userId: string,
      noteId: string,
      ownerColumn: string,
      ownerId: string,
      tag = "fresh",
    ) =>
      queryAs(
        app,
        { userId },
        `INSERT INTO notes.note_tag (note_id, tag, ${ownerColumn}) VALUES ($1, '${tag}', $2) RETURNING tag`,
        [noteId, ownerId],
      );

    await expect(insertTag(edit.sharee, edit.noteId, "user_id", edit.owner)).resolves.toEqual([
      { tag: "fresh" },
    ]);
    await expect(insertTag(view.sharee, view.noteId, "user_id", view.owner)).rejects.toThrow(
      /row-level security/,
    );
    await expect(
      insertTag(edit.sharee, edit.noteId, "user_id", edit.sharee, "other"),
    ).rejects.toThrow(/row-level security|foreign key/);
    await expect(
      insertTag(edit.sharee, edit.noteId, "family_id", edit.owner, "third"),
    ).rejects.toThrow(/row-level security/);
    const removed = await queryAs(
      app,
      { userId: edit.sharee },
      "DELETE FROM notes.note_tag WHERE note_id = $1 RETURNING tag",
      [edit.noteId],
    );
    expect(removed).toEqual([{ tag: "fresh" }]);
    await db.admin.query(
      "INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'kept', $2)",
      [view.noteId, view.owner],
    );
    expect(
      await queryAs(app, { userId: view.sharee }, "DELETE FROM notes.note_tag RETURNING tag"),
    ).toEqual([]);
  });

  it("gives a sharee no access to mentions", async () => {
    const { owner, sharee, noteId } = await sharedNote("edit");
    await db.admin.query(
      "INSERT INTO notes.note_mention (note_id, mentioned_user_id, user_id) VALUES ($1, $2, $3)",
      [noteId, randomUUID(), owner],
    );

    const rows = await queryAs(app, { userId: sharee }, "SELECT note_id FROM notes.note_mention");

    expect(rows).toEqual([]);
  });

  it("lets the owner share a personal note and refuses a share naming the owner", async () => {
    const owner = randomUUID();
    const target = randomUUID();
    const noteId = await insertNote({ userId: owner });
    const share = (sharedWith: string) =>
      queryAs(
        app,
        { userId: owner },
        `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
         VALUES ($1, $2, 'view', $3, $3) RETURNING version`,
        [noteId, sharedWith, owner],
      );

    await expect(share(target)).resolves.toEqual([{ version: 1 }]);
    await expect(share(owner)).rejects.toThrow(/row-level security/);
  });

  it("refuses a share written by a stranger, a sharee, or the person it names", async () => {
    const { owner, sharee, noteId } = await sharedNote("edit");
    const stranger = randomUUID();
    const share = (userId: string, sharedWith: string) =>
      queryAs(
        app,
        { userId },
        `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
         VALUES ($1, $2, 'edit', $3, $4)`,
        [noteId, sharedWith, userId, owner],
      );

    await expect(share(stranger, stranger)).rejects.toThrow(/row-level security/);
    await expect(share(sharee, randomUUID())).rejects.toThrow(/row-level security/);
    await expect(share(sharee, sharee)).rejects.toThrow(/row-level security/);
    await expect(
      queryAs(
        app,
        { userId: stranger },
        `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
         VALUES ($1, $2, 'edit', $2, $2)`,
        [noteId, stranger],
      ),
    ).rejects.toThrow(/row-level security|foreign key/);
  });

  it("lets a family member share a family note, but not with a member of that family", async () => {
    const familyId = randomUUID();
    const member = randomUUID();
    const otherMember = randomUUID();
    const outsider = randomUUID();
    await seedMembership(familyId, member);
    await seedMembership(familyId, otherMember);
    const noteId = await insertNote({ familyId });
    const share = (sharedWith: string) =>
      queryAs(
        app,
        { userId: member },
        `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, family_id)
         VALUES ($1, $2, 'view', $3, $4) RETURNING shared_with_user_id`,
        [noteId, sharedWith, member, familyId],
      );

    await expect(share(outsider)).resolves.toEqual([{ shared_with_user_id: outsider }]);
    await expect(share(otherMember)).rejects.toThrow(/row-level security/);
    await expect(share(member)).rejects.toThrow(/row-level security/);
    const seenByOtherMember = await queryAs(
      app,
      { userId: otherMember },
      "SELECT shared_with_user_id FROM notes.note_share",
    );
    expect(seenByOtherMember).toEqual([{ shared_with_user_id: outsider }]);
  });

  it("refuses a share on a family note from an ex-member and shows the sharee only the shared note", async () => {
    const familyId = randomUUID();
    const exMember = randomUUID();
    const outsider = randomUUID();
    await seedMembership(familyId, exMember, false);
    const noteId = await insertNote({ familyId });
    await insertNote({ familyId }, "Not shared");
    await insertShare(noteId, { familyId }, outsider, "view");

    await expect(
      queryAs(
        app,
        { userId: exMember },
        `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, family_id)
         VALUES ($1, $2, 'view', $3, $4)`,
        [noteId, randomUUID(), exMember, familyId],
      ),
    ).rejects.toThrow(/row-level security/);
    const seen = await queryAs(app, { userId: outsider }, "SELECT note_id FROM notes.note");
    expect(seen).toEqual([{ note_id: noteId }]);
  });

  it("lets a sharee leave but not change or remove another share", async () => {
    const { owner, sharee, noteId } = await sharedNote("edit");
    const second = randomUUID();
    await insertShare(noteId, { userId: owner }, second, "view");

    const changed = await queryAs(
      app,
      { userId: sharee },
      "UPDATE notes.note_share SET access_type = 'edit' WHERE shared_with_user_id = $1 RETURNING 1",
      [second],
    );
    const removedOther = await queryAs(
      app,
      { userId: sharee },
      "DELETE FROM notes.note_share WHERE shared_with_user_id = $1 RETURNING 1",
      [second],
    );
    const left = await queryAs(
      app,
      { userId: sharee },
      "DELETE FROM notes.note_share WHERE shared_with_user_id = $1 RETURNING 1",
      [sharee],
    );

    expect(changed).toEqual([]);
    expect(removedOther).toEqual([]);
    expect(left).toHaveLength(1);
    expect(await queryAs(app, { userId: sharee }, "SELECT note_id FROM notes.note")).toEqual([]);
  });

  it("lets the owner see, change and remove the shares of the note", async () => {
    const { owner, sharee, noteId } = await sharedNote("view");

    const seen = await queryAs(
      app,
      { userId: owner },
      "SELECT shared_with_user_id FROM notes.note_share",
    );
    const changed = await queryAs(
      app,
      { userId: owner },
      "UPDATE notes.note_share SET access_type = 'edit' WHERE note_id = $1 RETURNING version",
      [noteId],
    );
    const removed = await queryAs(
      app,
      { userId: owner },
      "DELETE FROM notes.note_share WHERE note_id = $1 RETURNING 1",
      [noteId],
    );

    expect(seen).toEqual([{ shared_with_user_id: sharee }]);
    expect(changed).toEqual([{ version: 2 }]);
    expect(removed).toHaveLength(1);
  });

  it("refuses to move a share to another note, person or owner", async () => {
    const { owner, noteId } = await sharedNote("view");

    for (const assignments of [
      `shared_with_user_id = '${randomUUID()}'`,
      `note_id = '${randomUUID()}'`,
      `user_id = NULL, family_id = '${randomUUID()}'`,
    ]) {
      await expect(
        queryAs(
          app,
          { userId: owner },
          `UPDATE notes.note_share SET ${assignments} WHERE note_id = $1`,
          [noteId],
        ),
      ).rejects.toThrow();
    }
  });

  it("returns only a boolean from can_insert_note_share, whatever ids are passed", async () => {
    const { owner, noteId } = await sharedNote("view");
    const stranger = randomUUID();
    const ask = (userId: string, noteArgument: string, target: string) =>
      queryAs(app, { userId }, "SELECT notes.can_insert_note_share($1, $2) AS answer", [
        noteArgument,
        target,
      ]);

    expect(await ask(stranger, noteId, randomUUID())).toEqual([{ answer: false }]);
    expect(await ask(stranger, randomUUID(), randomUUID())).toEqual([{ answer: false }]);
    expect(await ask(owner, randomUUID(), randomUUID())).toEqual([{ answer: false }]);
    expect(await ask(owner, noteId, owner)).toEqual([{ answer: false }]);
    expect(await ask(owner, noteId, randomUUID())).toEqual([{ answer: true }]);
    await expect(
      queryAs(app, {}, "SELECT notes.can_insert_note_share($1, $2)", [noteId, stranger]),
    ).resolves.toEqual([{ can_insert_note_share: false }]);
  });

  it("keeps the share version rising after a delete and a new share of the same pair", async () => {
    const owner = randomUUID();
    const sharee = randomUUID();
    const noteId = await insertNote({ userId: owner });
    const versionOf = async () =>
      (await db.admin.query("SELECT version FROM notes.note_share WHERE note_id = $1", [noteId]))
        .rows[0]?.version;

    await insertShare(noteId, { userId: owner }, sharee, "view");
    expect(await versionOf()).toBe(1);

    await db.admin.query("UPDATE notes.note_share SET access_type = 'edit' WHERE note_id = $1", [
      noteId,
    ]);
    expect(await versionOf()).toBe(2);

    await db.admin.query("UPDATE notes.note_share SET access_type = 'edit' WHERE note_id = $1", [
      noteId,
    ]);
    expect(await versionOf()).toBe(2);

    await db.admin.query("DELETE FROM notes.note_share WHERE note_id = $1", [noteId]);
    await insertShare(noteId, { userId: owner }, sharee, "view");
    expect(await versionOf()).toBe(3);

    await db.admin.query("DELETE FROM notes.note_share WHERE note_id = $1", [noteId]);
    await insertShare(noteId, { userId: owner }, randomUUID(), "view");
    expect(await versionOf()).toBe(1);
  });

  it("removes the shares and counters together with the note", async () => {
    const { noteId } = await sharedNote("edit");

    await db.admin.query("DELETE FROM notes.note WHERE note_id = $1", [noteId]);

    const shares = await db.admin.query("SELECT 1 FROM notes.note_share WHERE note_id = $1", [
      noteId,
    ]);
    const counters = await db.admin.query(
      "SELECT 1 FROM notes.note_share_counter WHERE note_id = $1",
      [noteId],
    );
    expect(shares.rowCount).toBe(0);
    expect(counters.rowCount).toBe(0);
  });

  it("gives a sharee no access to the counter and no context sees any share", async () => {
    const { sharee } = await sharedNote("edit");

    expect(
      await queryAs(app, { userId: sharee }, "SELECT 1 FROM notes.note_share_counter"),
    ).toEqual([]);
    expect(await queryAs(app, {}, "SELECT 1 FROM notes.note_share")).toEqual([]);
    expect(await queryAs(app, {}, "SELECT 1 FROM notes.note_share_counter")).toEqual([]);
  });

  it("rejects a share level other than view or edit, and manage in particular", async () => {
    const owner = randomUUID();
    const noteId = await insertNote({ userId: owner });

    for (const accessType of ["manage", "owner", ""]) {
      await expect(
        db.admin.query(
          `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
           VALUES ($1, $2, $3, $4, $4)`,
          [noteId, randomUUID(), accessType, owner],
        ),
      ).rejects.toThrow(/note_share_access_type_check/);
    }
  });
});
