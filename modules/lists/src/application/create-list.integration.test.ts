// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { truncateOutbox } from "../../test/truncate-outbox.js";
import { createList } from "./create-list.js";

describe("createList", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const familyId = randomUUID();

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

  it("creates a personal general list at version 1 with a list-created event", async () => {
    const list = await createList(
      db.db,
      { userId, familyId: null },
      { ownerUserId: userId, ownerFamilyId: null },
      { scope: "personal", title: "Books to read", listType: "general" },
    );

    expect(list).toMatchObject({
      title: "Books to read",
      listType: "general",
      version: 1,
      archived: false,
      deletedAt: null,
      ownerUserId: userId,
      ownerFamilyId: null,
    });
    const events = await db.admin.query<{ type: string; payload: { listId: string } }>(
      "SELECT type, payload FROM outbox.event",
    );
    expect(events.rows).toEqual([
      expect.objectContaining({
        type: "list-created-v1",
        payload: expect.objectContaining({ listId: list.id, title: "Books to read" }),
      }),
    ]);
  });

  it("creates a shopping list in the family of a member", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);

    const list = await createList(
      db.db,
      { userId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", title: "Groceries", listType: "shopping" },
    );

    expect(list).toMatchObject({
      listType: "shopping",
      ownerFamilyId: familyId,
      ownerUserId: null,
    });
  });
});
