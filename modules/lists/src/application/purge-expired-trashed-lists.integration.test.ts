// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { DAY_MS } from "@offgrid/background-worker";
import type { Logger } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { truncateOutbox } from "../../test/truncate-outbox.js";
import { createList } from "./create-list.js";
import { getList } from "./get-list.js";
import { purgeExpiredTrashedLists } from "./purge-expired-trashed-lists.js";
import { trashList } from "./trash-list.js";

describe("purgeExpiredTrashedLists", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const actor = { userId, familyId: null };
  const owner = { ownerUserId: userId, ownerFamilyId: null };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as Logger;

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

  const trashedList = async (title: string) => {
    const list = await createList(db.db, actor, owner, {
      scope: "personal",
      title,
      listType: "general",
    });
    await trashList(db.db, actor, list.id);
    return list.id;
  };

  it("removes lists trashed longer than the retention, keeps recent ones and publishes list-removed", async () => {
    const expiredId = await trashedList("Old");
    const recentId = await trashedList("Recent");
    await db.admin.query(
      "UPDATE lists.list SET deleted_at = now() - ($2::int * interval '1 day') WHERE list_id = $1",
      [expiredId, 31],
    );

    const counts = await purgeExpiredTrashedLists(
      db.db,
      new Date(Date.now() - 30 * DAY_MS),
      logger,
    );

    expect(counts).toEqual({ purgedCount: 1 });
    const remaining = await db.admin.query<{ list_id: string }>("SELECT list_id FROM lists.list");
    expect(remaining.rows.map((row) => row.list_id)).toEqual([recentId]);
    const events = await db.admin.query<{ type: string; payload: { listId: string } }>(
      "SELECT type, payload FROM outbox.event WHERE type = 'list-removed-v1'",
    );
    expect(events.rows).toEqual([
      expect.objectContaining({ payload: expect.objectContaining({ listId: expiredId }) }),
    ]);
  });

  it("does not show a purged list afterwards", async () => {
    const expiredId = await trashedList("Old");
    await db.admin.query(
      "UPDATE lists.list SET deleted_at = now() - ($2::int * interval '1 day') WHERE list_id = $1",
      [expiredId, 31],
    );

    await purgeExpiredTrashedLists(db.db, new Date(Date.now() - 30 * DAY_MS), logger);

    expect(await getList(db.db, actor, expiredId)).toEqual({ outcome: "not-found" });
  });
});
