// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createList } from "../create-list.js";
import { getList } from "../get-list.js";
import { restoreList } from "../restore-list.js";
import { trashList } from "../trash-list.js";
import { updateList } from "../update-list.js";
import { shareList } from "./share-list.js";

describe("list access by share level", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const viewer = randomUUID();
  const editor = randomUUID();
  const stranger = randomUUID();
  const ownerActor = { userId: owner, familyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES
         ($1, 'Owner', 1), ($2, 'Viewer', 1), ($3, 'Editor', 1), ($4, 'Stranger', 1)`,
      [owner, viewer, editor, stranger],
    );
  });

  const sharedList = async () => {
    const list = await createList(
      db.db,
      ownerActor,
      { ownerUserId: owner, ownerFamilyId: null },
      { scope: "personal", title: "Groceries", listType: "shopping" },
    );
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: viewer, accessType: "view" });
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: editor, accessType: "edit" });
    return list.id;
  };

  it("lets a view sharee read the list and refuses every change", async () => {
    const listId = await sharedList();
    const actor = { userId: viewer, familyId: null };

    expect(await getList(db.db, actor, listId)).toMatchObject({ outcome: "found" });
    expect(await updateList(db.db, actor, listId, { title: "Mine", expectedVersion: 1 })).toEqual({
      outcome: "forbidden",
    });
    expect(await trashList(db.db, actor, listId)).toEqual({ outcome: "forbidden" });
  });

  it("lets an edit sharee change the title and refuses archive, trash and restore", async () => {
    const listId = await sharedList();
    const actor = { userId: editor, familyId: null };

    expect(
      await updateList(db.db, actor, listId, { title: "Weekly", expectedVersion: 1 }),
    ).toMatchObject({
      outcome: "found",
      value: { title: "Weekly", version: 2 },
    });
    expect(await updateList(db.db, actor, listId, { archived: true, expectedVersion: 2 })).toEqual({
      outcome: "forbidden",
    });
    expect(await trashList(db.db, actor, listId)).toEqual({ outcome: "forbidden" });
    expect(await restoreList(db.db, actor, listId)).toEqual({ outcome: "forbidden" });
  });

  it("answers a stranger with not-found and never reveals the list", async () => {
    const listId = await sharedList();
    const actor = { userId: stranger, familyId: null };

    expect(await getList(db.db, actor, listId)).toEqual({ outcome: "not-found" });
    expect(await trashList(db.db, actor, listId)).toEqual({ outcome: "not-found" });
  });

  it("lets the owner trash the list and hides it from the sharees until restored", async () => {
    const listId = await sharedList();

    expect(await trashList(db.db, ownerActor, listId)).toMatchObject({ outcome: "found" });
    expect(await getList(db.db, { userId: viewer, familyId: null }, listId)).toEqual({
      outcome: "not-found",
    });
    expect(await restoreList(db.db, ownerActor, listId)).toMatchObject({ outcome: "found" });
  });
});
