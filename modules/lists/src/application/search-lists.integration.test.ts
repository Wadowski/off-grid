// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { truncateOutbox } from "../../test/truncate-outbox.js";
import { createList } from "./create-list.js";
import { createListItem } from "./create-list-item.js";
import { searchLists } from "./search-lists.js";
import { trashList } from "./trash-list.js";
import { trashListItem } from "./trash-list-item.js";
import { shareList } from "./shares/share-list.js";

describe("searchLists", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const anna = randomUUID();
  const ben = randomUUID();
  const cara = randomUUID();
  const familyId = randomUUID();
  const annaActor = { userId: anna, familyId: null };
  const benActor = { userId: ben, familyId: null };
  const annaOwner = { ownerUserId: anna, ownerFamilyId: null };
  const familyActor = { userId: ben, familyId };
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
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES
       ($1, 'Anna', 1), ($2, 'Ben', 1), ($3, 'Cara', 1)`,
      [anna, ben, cara],
    );
    await seedFamilyMember(db.admin, familyId, ben, true);
  });

  const createPersonalList = (actor: typeof annaActor, owner: typeof annaOwner, title: string) =>
    createList(db.db, actor, owner, { scope: "personal", title, listType: "shopping" });

  const addItem = async (actor: typeof annaActor, listId: string, text: string) => {
    const outcome = await createListItem(db.db, actor, listId, { text });
    if (outcome.outcome !== "found") {
      throw new Error("item was not created");
    }
    return outcome.value;
  };

  const search = (actor: typeof annaActor, q: string, limit = 25) =>
    searchLists(db.db, actor, { q, limit });

  it("finds a list by its title and an item by its text, case and accent insensitive", async () => {
    const groceries = await createPersonalList(annaActor, annaOwner, "Groceries");
    await addItem(annaActor, groceries.id, "Oát MILK");

    const page = await search(annaActor, "oat milk");

    expect(page).toEqual({
      items: [
        expect.objectContaining({
          kind: "item",
          text: "Oát MILK",
          listTitle: "Groceries",
          listType: "shopping",
          checked: false,
        }),
      ],
      hasMore: false,
    });
    expect((await search(annaActor, "grocer")).items).toEqual([
      expect.objectContaining({ kind: "list", listId: groceries.id, title: "Groceries" }),
    ]);
  });

  it("never returns a personal list of another person, or its items", async () => {
    const secret = await createPersonalList(
      benActor,
      { ownerUserId: ben, ownerFamilyId: null },
      "Secret gifts",
    );
    await addItem(benActor, secret.id, "Gift card");

    expect((await search(annaActor, "gifts")).items).toEqual([]);
    expect((await search(annaActor, "gift card")).items).toEqual([]);
  });

  it("returns a list shared with view access, its items included", async () => {
    const camping = await createPersonalList(
      benActor,
      { ownerUserId: ben, ownerFamilyId: null },
      "Camping",
    );
    await addItem(benActor, camping.id, "Tent pegs");
    const shared = await shareList(db.db, benActor, camping.id, {
      sharedWithUserId: anna,
      accessType: "view",
    });
    expect(shared.outcome).toBe("created");

    const page = await search(annaActor, "pegs");

    expect(page.items).toEqual([
      expect.objectContaining({ kind: "item", text: "Tent pegs", listTitle: "Camping" }),
    ]);
  });

  it("returns a family list to every member of the family", async () => {
    const family = await createList(db.db, familyActor, familyOwner, {
      scope: "family",
      title: "Home stock",
      listType: "shopping",
    });
    await addItem(familyActor, family.id, "Eggs");

    expect((await search(familyActor, "eggs")).items).toHaveLength(1);
    expect((await search(annaActor, "eggs")).items).toEqual([]);
  });

  it("hides a trashed list and a trashed item", async () => {
    const old = await createPersonalList(annaActor, annaOwner, "Old list");
    await addItem(annaActor, old.id, "Stale bread");
    await trashList(db.db, annaActor, old.id);
    expect((await search(annaActor, "stale")).items).toEqual([]);
    expect((await search(annaActor, "old")).items).toEqual([]);

    const fresh = await createPersonalList(annaActor, annaOwner, "Fresh");
    const oat = await addItem(annaActor, fresh.id, "Oat milk");
    await trashListItem(db.db, annaActor, oat.id);
    expect((await search(annaActor, "oat")).items).toEqual([]);
  });

  it("reports hasMore and keeps the limit", async () => {
    const list = await createPersonalList(annaActor, annaOwner, "Milk lists");
    await addItem(annaActor, list.id, "Milk one");
    await addItem(annaActor, list.id, "Milk two");

    const page = await search(annaActor, "milk", 2);

    expect(page.items).toHaveLength(2);
    expect(page.hasMore).toBe(true);
  });
});
