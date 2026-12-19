// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startListsTestDatabase } from "../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../test/types.js";
import { truncateOutbox } from "../../test/truncate-outbox.js";
import { createList } from "./create-list.js";
import { getList } from "./get-list.js";
import { VersionConflictError } from "./errors/version-conflict-error.js";
import { restoreList } from "./restore-list.js";
import { trashList } from "./trash-list.js";
import { updateList } from "./update-list.js";

describe("updateList, trashList and restoreList", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const actor = { userId, familyId: null };
  const owner = { ownerUserId: userId, ownerFamilyId: null };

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

  const createPersonalList = () =>
    createList(db.db, actor, owner, {
      scope: "personal",
      title: "Groceries",
      listType: "shopping",
    });

  it("changes the title when the expected version matches and bumps the version", async () => {
    const list = await createPersonalList();

    const outcome = await updateList(db.db, actor, list.id, {
      title: "Weekly groceries",
      expectedVersion: 1,
    });

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { title: "Weekly groceries", version: 2 },
    });
  });

  it("publishes the new title with the list-updated event", async () => {
    const list = await createPersonalList();
    await updateList(db.db, actor, list.id, { title: "Weekly groceries", expectedVersion: 1 });

    const events = await db.admin.query<{ payload: { title: string } }>(
      "SELECT payload FROM outbox.event WHERE type = 'list-updated-v1'",
    );
    expect(events.rows.map((row) => row.payload.title)).toEqual(["Weekly groceries"]);
  });

  it("refuses a stale version with the current version and changes nothing", async () => {
    const list = await createPersonalList();
    await updateList(db.db, actor, list.id, { title: "First", expectedVersion: 1 });

    const stale = updateList(db.db, actor, list.id, { title: "Second", expectedVersion: 1 });

    await expect(stale).rejects.toBeInstanceOf(VersionConflictError);
    await expect(stale).rejects.toMatchObject({ currentVersion: 2 });
    const current = await getList(db.db, actor, list.id);
    expect(current).toMatchObject({ outcome: "found", value: { title: "First", version: 2 } });
  });

  it("moves a list to the trash and brings it back on restore", async () => {
    const list = await createPersonalList();

    const trashed = await trashList(db.db, actor, list.id);
    expect(trashed).toMatchObject({ outcome: "found", value: { version: 2 } });
    expect(trashed.outcome === "found" && trashed.value.deletedAt).not.toBeNull();

    const restored = await restoreList(db.db, actor, list.id);
    expect(restored).toMatchObject({ outcome: "found", value: { deletedAt: null, version: 3 } });
  });

  it("does not change a trashed list", async () => {
    const list = await createPersonalList();
    await trashList(db.db, actor, list.id);

    const outcome = await updateList(db.db, actor, list.id, {
      title: "Renamed",
      expectedVersion: 2,
    });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("reports a list that is not visible to the caller as not found", async () => {
    const other = { userId: randomUUID(), familyId: null };

    expect(await getList(db.db, other, randomUUID())).toEqual({ outcome: "not-found" });
  });
});
