// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { seedUserDirectory } from "../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { truncateOutbox } from "../../test/truncate-outbox.js";
import { createList } from "./create-list.js";
import { createListItem } from "./create-list-item.js";
import { VersionConflictError } from "./errors/version-conflict-error.js";
import { restoreListItem } from "./restore-list-item.js";
import { restoreList } from "./restore-list.js";
import { setListItemChecked } from "./set-list-item-checked.js";
import { shareList } from "./shares/share-list.js";
import { trashList } from "./trash-list.js";
import { trashListItem } from "./trash-list-item.js";
import { updateListItem } from "./update-list-item.js";

describe("list items", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const familyId = randomUUID();
  const actor = { userId, familyId: null };
  const owner = { ownerUserId: userId, ownerFamilyId: null };
  const familyActor = { userId, familyId };
  const familyOwner = { ownerUserId: null, ownerFamilyId: familyId };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
  });

  const personalList = (listType: "shopping" | "general" = "shopping") =>
    createList(db.db, actor, owner, { scope: "personal", title: "Groceries", listType });

  const addItem = async (listId: string, text: string, status?: string) => {
    const outcome = await createListItem(db.db, actor, listId, { text, status });
    if (outcome.outcome !== "found") {
      throw new Error("item was not created");
    }
    return outcome.value;
  };

  it("adds a shopping item as to buy and unchecked", async () => {
    const list = await personalList();

    const item = await addItem(list.id, "Milk");

    expect(item).toMatchObject({
      text: "Milk",
      status: "to_buy",
      checked: false,
      version: 1,
      listType: "shopping",
    });
  });

  it("adds a general item as open", async () => {
    const list = await personalList("general");

    const item = await addItem(list.id, "Dishes");

    expect(item).toMatchObject({ status: "open", checked: false });
  });

  it("refuses a status that the list type does not have", async () => {
    const list = await personalList();

    const outcome = await createListItem(db.db, actor, list.id, {
      text: "Milk",
      status: "open",
    });

    expect(outcome).toEqual({ outcome: "invalid", reason: "status" });
  });

  it("stores the normalized text used for matching", async () => {
    const list = await personalList();

    const item = await addItem(list.id, "  Oát   MILK ");

    const row = await db.admin.query(
      "SELECT text, normalized_text FROM lists.item WHERE item_id = $1",
      [item.id],
    );
    expect(row.rows[0]).toEqual({ text: "  Oát   MILK ", normalized_text: "oat milk" });
  });

  it("checks and unchecks an item through the status of its list type", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");

    const checked = await setListItemChecked(db.db, actor, item.id, 1, true);
    expect(checked).toMatchObject({
      outcome: "found",
      value: { status: "bought", checked: true, version: 2 },
    });

    const unchecked = await setListItemChecked(db.db, actor, item.id, 2, false);
    expect(unchecked).toMatchObject({
      outcome: "found",
      value: { status: "to_buy", checked: false, version: 3 },
    });
  });

  it("refuses a stale version with the current version and changes nothing", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");
    await setListItemChecked(db.db, actor, item.id, 1, true);

    const stale = setListItemChecked(db.db, actor, item.id, 1, false);

    await expect(stale).rejects.toBeInstanceOf(VersionConflictError);
    await expect(stale).rejects.toMatchObject({ currentVersion: 2 });
    const row = await db.admin.query("SELECT status, version FROM lists.item WHERE item_id = $1", [
      item.id,
    ]);
    expect(row.rows[0]).toEqual({ status: "bought", version: 2 });
  });

  it("changes the text and refuses a status of another list type", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");

    const rejected = await updateListItem(db.db, actor, item.id, {
      expectedVersion: 1,
      status: "done",
    });
    expect(rejected).toEqual({ outcome: "invalid", reason: "status" });

    const changed = await updateListItem(db.db, actor, item.id, {
      expectedVersion: 1,
      text: "Oat milk",
    });
    expect(changed).toMatchObject({ outcome: "found", value: { text: "Oat milk", version: 2 } });
  });

  it("hides a trashed item and brings it back on restore", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");

    const trashed = await trashListItem(db.db, actor, item.id);
    expect(trashed).toMatchObject({ outcome: "found", value: { version: 2 } });
    expect(await updateListItem(db.db, actor, item.id, { expectedVersion: 2, text: "x" })).toEqual({
      outcome: "not-found",
    });

    const restored = await restoreListItem(db.db, actor, item.id);
    expect(restored).toMatchObject({ outcome: "found", value: { deletedAt: null, version: 3 } });
  });

  it("hides the items of a trashed list until the list is restored", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");

    await trashList(db.db, actor, list.id);
    expect(await trashListItem(db.db, actor, item.id)).toEqual({ outcome: "not-found" });

    await restoreList(db.db, actor, list.id);
    expect(await setListItemChecked(db.db, actor, item.id, 1, true)).toMatchObject({
      outcome: "found",
      value: { checked: true },
    });
  });

  it("assigns an unshared personal list item only to its owner", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");

    expect(
      await updateListItem(db.db, actor, item.id, { expectedVersion: 1, assigneeUserId: userId }),
    ).toMatchObject({ outcome: "found", value: { assigneeUserId: userId } });
    expect(
      await updateListItem(db.db, actor, item.id, {
        expectedVersion: 2,
        assigneeUserId: otherUserId,
      }),
    ).toEqual({ outcome: "invalid", reason: "assignee" });
  });

  it.each(["view", "edit"] as const)(
    "assigns a personal list item to a person it is shared with for %s",
    async (accessType) => {
      await seedUserDirectory(db.admin, otherUserId, "Ben Kowalski");
      const list = await personalList();
      const item = await addItem(list.id, "Milk");
      await shareList(db.db, actor, list.id, { sharedWithUserId: otherUserId, accessType });

      expect(
        await updateListItem(db.db, actor, item.id, {
          expectedVersion: 1,
          assigneeUserId: otherUserId,
        }),
      ).toMatchObject({ outcome: "found", value: { assigneeUserId: otherUserId } });
    },
  );

  it("assigns a family list item only to a family member", async () => {
    const memberId = randomUUID();
    const outsiderId = randomUUID();
    await seedFamilyMember(db.admin, familyId, userId, true);
    await seedFamilyMember(db.admin, familyId, memberId, true);
    await seedFamilyMember(db.admin, familyId, outsiderId, false);
    const list = await createList(db.db, familyActor, familyOwner, {
      scope: "family",
      title: "Home groceries",
      listType: "shopping",
    });
    const created = await createListItem(db.db, familyActor, list.id, { text: "Eggs" });
    if (created.outcome !== "found") {
      throw new Error("item was not created");
    }

    expect(
      await updateListItem(db.db, familyActor, created.value.id, {
        expectedVersion: 1,
        assigneeUserId: memberId,
      }),
    ).toMatchObject({ outcome: "found", value: { assigneeUserId: memberId } });
    expect(
      await updateListItem(db.db, familyActor, created.value.id, {
        expectedVersion: 2,
        assigneeUserId: outsiderId,
      }),
    ).toEqual({ outcome: "invalid", reason: "assignee" });
  });

  it("publishes an event for each change to an item", async () => {
    const list = await personalList();
    const item = await addItem(list.id, "Milk");
    await setListItemChecked(db.db, actor, item.id, 1, true);

    const events = await db.admin.query(
      "SELECT type FROM outbox.event WHERE type LIKE 'item-%' ORDER BY sequence",
    );
    expect(events.rows.map((row) => row.type)).toEqual(["item-created-v1", "item-updated-v1"]);
  });
});
