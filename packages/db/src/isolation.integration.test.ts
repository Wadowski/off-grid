// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import type { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestDatabase } from "../test/start-test-database.js";
import type { Context, TestDatabase } from "../test/types.js";
import { createModuleDb, withFamilyContext, withUserContext } from "./index.js";

const queryAs = async (client: Client, context: Context, sql: string, params: unknown[] = []) => {
  await client.query("BEGIN");
  try {
    if (context.familyId) {
      await client.query("SELECT set_config('app.family_id', $1, true)", [context.familyId]);
    }
    if (context.userId) {
      await client.query("SELECT set_config('app.user_id', $1, true)", [context.userId]);
    }
    const { rows } = await client.query(sql, params);
    await client.query("COMMIT");
    return rows;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

describe("row level isolation and the shared runtime role", () => {
  let db: TestDatabase;

  const familyA = randomUUID();
  const familyB = randomUUID();
  const userOne = randomUUID();
  const userTwo = randomUUID();

  beforeAll(async () => {
    db = await startTestDatabase();
    await db.admin.query(
      "INSERT INTO family.family (family_id, name) VALUES ($1, 'A'), ($2, 'B')",
      [familyA, familyB],
    );
    await db.admin.query(
      "INSERT INTO family.family_member (family_id, user_id) VALUES ($1, $2), ($3, $4)",
      [familyA, userOne, familyB, userTwo],
    );
  }, 120_000);

  afterAll(async () => {
    await db?.stop();
  });

  describe("family scope", () => {
    it("shows only the family rows in context", async () => {
      const client = await db.connectClient();
      try {
        const rows = await queryAs(client, { familyId: familyA }, "SELECT name FROM family.family");
        expect(rows).toEqual([{ name: "A" }]);
      } finally {
        await client.end();
      }
    });

    it("shows nothing when no family is in context", async () => {
      const client = await db.connectClient();
      try {
        const rows = await queryAs(client, {}, "SELECT name FROM family.family");
        expect(rows).toEqual([]);
      } finally {
        await client.end();
      }
    });

    it("refuses to insert a membership row for another family", async () => {
      const client = await db.connectClient();
      try {
        await expect(
          queryAs(
            client,
            { familyId: familyA },
            "INSERT INTO family.family_member (family_id, user_id) VALUES ($1, $2)",
            [familyB, randomUUID()],
          ),
        ).rejects.toThrow(/row-level security/);
      } finally {
        await client.end();
      }
    });
  });

  describe("user memberships", () => {
    it("shows a user only the memberships that name them", async () => {
      const client = await db.connectClient();
      try {
        const rows = await queryAs(
          client,
          { userId: userOne },
          "SELECT family_id FROM family.family_member",
        );
        expect(rows).toEqual([{ family_id: familyA }]);
      } finally {
        await client.end();
      }
    });

    it("shows a user the families they belong to and no others", async () => {
      const client = await db.connectClient();
      try {
        const rows = await queryAs(client, { userId: userTwo }, "SELECT name FROM family.family");
        expect(rows).toEqual([{ name: "B" }]);
      } finally {
        await client.end();
      }
    });
  });

  describe("shared runtime role", () => {
    it("refuses direct writes to a shared table", async () => {
      const client = await db.connectClient();
      try {
        await expect(
          queryAs(
            client,
            {},
            "INSERT INTO outbox.subscriber_cursor (subscriber, last_sequence) VALUES ('x', 1)",
          ),
        ).rejects.toThrow(/permission denied/);
      } finally {
        await client.end();
      }
    });

    it("refuses direct reads of the event log, which the bus reads through functions", async () => {
      const client = await db.connectClient();
      try {
        await expect(queryAs(client, {}, "SELECT id FROM outbox.event")).rejects.toThrow(
          /permission denied/,
        );
      } finally {
        await client.end();
      }
    });
  });

  describe("Prisma client with the request context helpers", () => {
    it("reads only the context family through the module client", async () => {
      const prisma = createModuleDb(db.connectPool());
      try {
        const names = await prisma.$transaction(async (tx) => {
          await withFamilyContext(tx, familyB);
          return tx.$queryRawUnsafe<{ name: string }[]>("SELECT name FROM family.family");
        });
        expect(names).toEqual([{ name: "B" }]);
      } finally {
        await prisma.$disconnect();
      }
    });

    it("sets the user context for the transaction only", async () => {
      const prisma = createModuleDb(db.connectPool());
      try {
        const inside = await prisma.$transaction(async (tx) => {
          await withUserContext(tx, userOne);
          return tx.$queryRawUnsafe<{ family_id: string }[]>(
            "SELECT family_id FROM family.family_member",
          );
        });
        expect(inside).toEqual([{ family_id: familyA }]);

        const outside = await prisma.$queryRawUnsafe("SELECT family_id FROM family.family_member");
        expect(outside).toEqual([]);
      } finally {
        await prisma.$disconnect();
      }
    });
  });
  describe("notes module tables", () => {
    const notesOwnedTables = [
      "folder",
      "note",
      "note_tag",
      "note_mention",
      "note_share",
      "note_share_counter",
    ];
    const noteOwner = randomUUID();
    const strangerWithFamily = randomUUID();
    let noteId: string;

    beforeAll(async () => {
      noteId = randomUUID();
      const folderId = randomUUID();
      await db.admin.query(
        "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'F')",
        [folderId, noteOwner],
      );
      await db.admin.query(
        "INSERT INTO notes.note (note_id, folder_id, user_id) VALUES ($1, $2, $3)",
        [noteId, folderId, noteOwner],
      );
      await db.admin.query(
        "INSERT INTO notes.note_tag (note_id, tag, user_id) VALUES ($1, 'a', $2)",
        [noteId, noteOwner],
      );
      await db.admin.query(
        "INSERT INTO notes.note_mention (note_id, mentioned_user_id, user_id) VALUES ($1, $2, $3)",
        [noteId, randomUUID(), noteOwner],
      );
      await db.admin.query(
        `INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id)
         VALUES ($1, $2, 'view', $3, $3)`,
        [noteId, randomUUID(), noteOwner],
      );
      await db.admin.query(
        "INSERT INTO notes.family_membership (family_id, user_id, source_version, is_member) VALUES ($1, $2, 1, true)",
        [familyA, strangerWithFamily],
      );
    });

    const countAs = async (context: Context, table: string) => {
      const client = await db.connectClient();
      try {
        const rows = await queryAs(
          client,
          context,
          `SELECT count(*)::int AS n FROM notes.${table}`,
        );
        return rows[0]?.n;
      } finally {
        await client.end();
      }
    };

    it("returns nothing from any notes table without a user or family in context", async () => {
      for (const table of [...notesOwnedTables, "family_membership", "user_directory"]) {
        expect(await countAs({}, table), table).toBe(0);
      }
    });

    it("returns nothing from the owned notes tables to another user or to a family context", async () => {
      for (const table of notesOwnedTables) {
        expect(await countAs({ userId: strangerWithFamily }, table), table).toBe(0);
        expect(await countAs({ familyId: familyA }, table), table).toBe(0);
        expect(await countAs({ userId: strangerWithFamily, familyId: familyA }, table), table).toBe(
          0,
        );
      }
    });

    it("returns the rows of the owner", async () => {
      for (const table of notesOwnedTables) {
        expect(await countAs({ userId: noteOwner }, table), table).toBe(1);
      }
    });
  });
});
