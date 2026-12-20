// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { countLists } from "./count-lists.js";
import { createList } from "./create-list.js";
import { trashList } from "./trash-list.js";

describe("countLists", { timeout: 60_000 }, () => {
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

  const createPersonal = (title: string, listType: "general" | "shopping") =>
    createList(
      db.db,
      actor,
      { ownerUserId: userId, ownerFamilyId: null },
      { scope: "personal", title, listType },
    );

  const createFamily = (title: string) =>
    createList(
      db.db,
      actor,
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", title, listType: "general" },
    );

  it("counts the lists of every collection and the trash", async () => {
    await createPersonal("Books", "general");
    await createPersonal("Groceries", "shopping");
    await createFamily("Chores");
    const old = await createPersonal("Old", "general");
    await trashList(db.db, actor, old.id);

    const counts = await countLists(db.db, actor);

    expect(counts).toEqual({
      all: 3,
      general: 2,
      shopping: 1,
      personal: 2,
      families: [{ familyId, count: 1 }],
      trash: 1,
    });
  });

  it("counts nothing for another person", async () => {
    await createPersonal("Books", "general");

    const counts = await countLists(db.db, { userId: randomUUID(), familyId: null });

    expect(counts).toEqual({
      all: 0,
      general: 0,
      shopping: 0,
      personal: 0,
      families: [],
      trash: 0,
    });
  });
});
