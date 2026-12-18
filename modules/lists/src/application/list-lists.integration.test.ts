// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { createList } from "./create-list.js";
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

  it("does not show a personal list of another user", async () => {
    await createIn("personal", "Private", "general");
    const other = { userId: randomUUID(), familyId: null };

    const page = await listLists(db.db, other, query(), null);

    expect(page.items).toEqual([]);
  });
});
