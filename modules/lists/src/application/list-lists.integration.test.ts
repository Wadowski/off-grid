// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { createList } from "./create-list.js";
import { createListItem } from "./create-list-item.js";
import { restoreList } from "./restore-list.js";
import { setListItemChecked } from "./set-list-item-checked.js";
import { shareList } from "./shares/share-list.js";
import { trashListItem } from "./trash-list-item.js";
import { listLists } from "./list-lists.js";
import { trashList } from "./trash-list.js";
import type { ListListQuery } from "../types.js";

describe("listLists", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const familyId = randomUUID();
  const actor = { userId, familyId };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedFamilyMember(db.admin, familyId, userId, true);
  });

  const query = (overrides: Partial<ListListQuery> = {}): ListListQuery => ({
    limit: 50,
    sort: "updated",
    direction: "desc",
    archived: false,
    trashed: false,
    ...overrides,
  });

  const createIn = (
    scope: "personal" | "family",
    title: string,
    listType: "general" | "shopping",
  ) =>
    createList(
      db.db,
      actor,
      scope === "personal"
        ? { ownerUserId: userId, ownerFamilyId: null }
        : { ownerUserId: null, ownerFamilyId: familyId },
      { scope, title, listType },
    );

  it("filters by scope and list type and counts the matches", async () => {
    await createIn("personal", "Books", "general");
    await createIn("personal", "Groceries", "shopping");
    await createIn("family", "Chores", "general");

    const page = await listLists(
      db.db,
      actor,
      query({ scope: "personal", listType: "shopping" }),
      null,
    );

    expect(page.total).toBe(1);
    expect(page.items.map((list) => list.title)).toEqual(["Groceries"]);
  });

  it("leaves out trashed lists", async () => {
    const list = await createIn("personal", "Old", "general");
    await trashList(db.db, actor, list.id);

    const page = await listLists(db.db, actor, query(), null);

    expect(page.items).toEqual([]);
  });

  it("pages through lists with a cursor and reports the total", async () => {
    await createIn("personal", "A", "general");
    await createIn("personal", "B", "general");
    await createIn("personal", "C", "general");

    const first = await listLists(
      db.db,
      actor,
      query({ limit: 2, sort: "created", direction: "asc" }),
      null,
    );
    expect(first.items).toHaveLength(2);
    expect(first.total).toBe(3);
    expect(first.nextCursor).not.toBeNull();

    const second = await listLists(
      db.db,
      actor,
      query({ limit: 2, sort: "created", direction: "asc" }),
      first.nextCursor === null
        ? null
        : { sortValue: first.items[1]!.createdAt.toISOString(), id: first.items[1]!.id },
    );
    expect(second.items.map((list) => list.title)).toEqual(["C"]);
  });

  it("filters by title ignoring case", async () => {
    await createIn("personal", "Books", "general");
    await createIn("personal", "Chores", "general");

    const page = await listLists(db.db, actor, query({ q: "BOO" }), null);

    expect(page.items.map((list) => list.title)).toEqual(["Books"]);
    expect(page.total).toBe(1);
  });

  it("limits the family filter to the families of the person", async () => {
    await createIn("family", "Chores", "general");

    const own = await listLists(db.db, actor, query({ familyId }), null);
    const foreign = await listLists(db.db, actor, query({ familyId: randomUUID() }), null);

    expect(own.items.map((list) => list.title)).toEqual(["Chores"]);
    expect(foreign.items).toEqual([]);
  });

  it("shows only trashed lists in the trashed view and returns a restored list", async () => {
    const list = await createIn("personal", "Old", "general");
    await createIn("personal", "Current", "general");
    await trashList(db.db, actor, list.id);

    const trashed = await listLists(db.db, actor, query({ trashed: true }), null);
    await restoreList(db.db, actor, list.id);
    const afterRestore = await listLists(db.db, actor, query({ trashed: true }), null);

    expect(trashed.items.map((item) => item.title)).toEqual(["Old"]);
    expect(trashed.items[0]?.deletedAt).not.toBeNull();
    expect(afterRestore.items).toEqual([]);
  });

  it("pages by title across pages and breaks ties by id", async () => {
    await createIn("personal", "Same", "general");
    await createIn("personal", "Same", "general");
    await createIn("personal", "Zebra", "general");

    const first = await listLists(
      db.db,
      actor,
      query({ limit: 2, sort: "title", direction: "asc" }),
      null,
    );
    const lastOfFirst = first.items[1]!;
    const second = await listLists(
      db.db,
      actor,
      query({ limit: 2, sort: "title", direction: "asc" }),
      { sortValue: lastOfFirst.title, id: lastOfFirst.id },
    );

    expect(first.items.map((list) => list.title)).toEqual(["Same", "Same"]);
    expect(second.items.map((list) => list.title)).toEqual(["Zebra"]);
  });

  it("counts items and checked items without trashed items, and counts shares", async () => {
    const list = await createIn("personal", "Groceries", "shopping");
    const sharee = randomUUID();
    await db.admin.query(
      "INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES ($1, 'Sharee', 1)",
      [sharee],
    );
    await createListItem(db.db, actor, list.id, { text: "Milk" });
    const bread = await createListItem(db.db, actor, list.id, { text: "Bread" });
    const eggs = await createListItem(db.db, actor, list.id, { text: "Eggs" });
    if (bread.outcome !== "found" || eggs.outcome !== "found") {
      throw new Error("items were not created");
    }
    await setListItemChecked(db.db, actor, bread.value.id, bread.value.version, true);
    await trashListItem(db.db, actor, eggs.value.id);
    await shareList(db.db, actor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    const page = await listLists(db.db, actor, query(), null);

    expect(page.items[0]).toMatchObject({ itemCount: 2, checkedCount: 1, sharedWithCount: 1 });
  });

  it("does not show a personal list of another user", async () => {
    await createIn("personal", "Private", "general");
    const other = { userId: randomUUID(), familyId: null };

    const page = await listLists(db.db, other, query(), null);

    expect(page.items).toEqual([]);
  });
});
