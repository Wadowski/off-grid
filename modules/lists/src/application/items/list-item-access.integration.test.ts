// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { createListItem } from "../create-list-item.js";
import { createList } from "../create-list.js";
import { restoreListItem } from "../restore-list-item.js";
import { setListItemChecked } from "../set-list-item-checked.js";
import { shareList } from "../shares/share-list.js";
import { trashListItem } from "../trash-list-item.js";
import { updateListItem } from "../update-list-item.js";

describe("list item access by share level", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const viewer = randomUUID();
  const editor = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();
  const ownerActor = { userId: owner, familyId: null };
  const viewerActor = { userId: viewer, familyId: null };
  const editorActor = { userId: editor, familyId: null };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedUserDirectory(db.admin, owner, "Anna");
    await seedUserDirectory(db.admin, viewer, "Vera");
    await seedUserDirectory(db.admin, editor, "Ed");
  });

  const sharedItem = async (scope: "personal" | "family" = "personal") => {
    const actor = scope === "family" ? { userId: owner, familyId } : ownerActor;
    if (scope === "family") {
      await seedFamilyMember(db.admin, familyId, owner, true);
    }
    const list = await createList(
      db.db,
      actor,
      scope === "family"
        ? { ownerUserId: null, ownerFamilyId: familyId }
        : { ownerUserId: owner, ownerFamilyId: null },
      { scope, title: "Groceries", listType: "shopping" },
    );
    await shareList(db.db, actor, list.id, { sharedWithUserId: viewer, accessType: "view" });
    await shareList(db.db, actor, list.id, { sharedWithUserId: editor, accessType: "edit" });
    const created = await createListItem(db.db, actor, list.id, { text: "Milk" });
    if (created.outcome !== "found") {
      throw new Error("item was not created");
    }
    return { listId: list.id, itemId: created.value.id };
  };

  const storedItems = async () => {
    const rows = await db.admin.query(
      "SELECT text, status, version, deleted_at IS NOT NULL AS trashed FROM lists.item",
    );
    return rows.rows;
  };

  const untouched = [{ text: "Milk", status: "to_buy", version: 1, trashed: false }];

  it.each(["personal", "family"] as const)(
    "refuses every item change of a view sharee on a %s list",
    async (scope) => {
      const { listId, itemId } = await sharedItem(scope);
      const forbidden = { outcome: "forbidden" };

      expect(await createListItem(db.db, viewerActor, listId, { text: "Eggs" })).toEqual(forbidden);
      expect(await setListItemChecked(db.db, viewerActor, itemId, 1, true)).toEqual(forbidden);
      expect(await setListItemChecked(db.db, viewerActor, itemId, 1, false)).toEqual(forbidden);
      expect(
        await updateListItem(db.db, viewerActor, itemId, {
          expectedVersion: 1,
          assigneeUserId: owner,
        }),
      ).toEqual(forbidden);
      expect(await trashListItem(db.db, viewerActor, itemId)).toEqual(forbidden);
      expect(await storedItems()).toEqual(untouched);
    },
  );

  it("answers a stranger with not-found", async () => {
    const { listId, itemId } = await sharedItem();
    const actor = { userId: stranger, familyId: null };

    expect(await createListItem(db.db, actor, listId, { text: "Eggs" })).toEqual({
      outcome: "not-found",
    });
    expect(await setListItemChecked(db.db, actor, itemId, 1, true)).toEqual({
      outcome: "not-found",
    });
    expect(await storedItems()).toEqual(untouched);
  });

  it.each(["personal", "family"] as const)(
    "lets an edit sharee add, check and change items on a %s list",
    async (scope) => {
      const { listId, itemId } = await sharedItem(scope);

      expect(await setListItemChecked(db.db, editorActor, itemId, 1, true)).toMatchObject({
        outcome: "found",
        value: { checked: true, version: 2 },
      });
      expect(
        await updateListItem(db.db, editorActor, itemId, {
          expectedVersion: 2,
          text: "Oat milk for @Anna",
        }),
      ).toMatchObject({ outcome: "found", value: { text: "Oat milk for @Anna", version: 3 } });
      expect(
        await updateListItem(db.db, editorActor, itemId, { expectedVersion: 3, text: "Milk" }),
      ).toMatchObject({ outcome: "found", value: { mentions: [] } });
      expect(await createListItem(db.db, editorActor, listId, { text: "Eggs" })).toMatchObject({
        outcome: "found",
        value: { text: "Eggs" },
      });
    },
  );

  it("lets a member of the active family change items before the membership arrives", async () => {
    const actor = { userId: owner, familyId };
    const list = await createList(
      db.db,
      actor,
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", title: "Groceries", listType: "shopping" },
    );

    const created = await createListItem(db.db, actor, list.id, { text: "Milk" });

    expect(created).toMatchObject({ outcome: "found", value: { text: "Milk" } });
  });

  it("refuses trash and restore of an item by an edit sharee", async () => {
    const { itemId } = await sharedItem();

    expect(await trashListItem(db.db, editorActor, itemId)).toEqual({ outcome: "forbidden" });
    expect(await storedItems()).toEqual(untouched);

    await trashListItem(db.db, ownerActor, itemId);
    expect(await restoreListItem(db.db, editorActor, itemId)).toEqual({ outcome: "not-found" });
  });
});
