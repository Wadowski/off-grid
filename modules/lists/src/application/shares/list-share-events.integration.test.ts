// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { createList } from "../create-list.js";
import { removeListShare } from "./remove-list-share.js";
import { shareList } from "./share-list.js";
import { updateListShare } from "./update-list-share.js";

describe("list share events", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const sharee = randomUUID();
  const ownerActor = { userId: owner, familyId: null };
  const shareeActor = { userId: sharee, familyId: null };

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
      "INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES ($1, 'Owner', 1), ($2, 'Sharee', 1)",
      [owner, sharee],
    );
  });

  const createPersonalList = () =>
    createList(
      db.db,
      ownerActor,
      { ownerUserId: owner, ownerFamilyId: null },
      { scope: "personal", title: "Groceries", listType: "shopping" },
    );

  const addedEvents = () => readOutboxEvents(db.admin, "list-share-added-v1");
  const removedEvents = () => readOutboxEvents(db.admin, "list-share-removed-v1");

  it("publishes a share added event with the share version and no title", async () => {
    const list = await createPersonalList();

    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    const events = await addedEvents();
    expect(events).toHaveLength(1);
    expect(events[0]?.source_version).toBe(1);
    expect(events[0]?.payload).toEqual({
      listId: list.id,
      ownerUserId: owner,
      ownerFamilyId: null,
      sharedWithUserId: sharee,
      sharedByUserId: owner,
      accessType: "view",
    });
  });

  it("publishes nothing when the same share is made again", async () => {
    const list = await createPersonalList();
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    expect(await addedEvents()).toHaveLength(1);
  });

  it("raises the share version when the access changes", async () => {
    const list = await createPersonalList();
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    await updateListShare(db.db, ownerActor, list.id, sharee, "edit");

    expect((await addedEvents()).map((event) => event.source_version)).toEqual([1, 2]);
  });

  it("publishes a removal with the version of the removed share", async () => {
    const list = await createPersonalList();
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });
    await updateListShare(db.db, ownerActor, list.id, sharee, "edit");

    await removeListShare(db.db, ownerActor, list.id, sharee);

    const events = await removedEvents();
    expect(events).toHaveLength(1);
    expect(events[0]?.source_version).toBe(2);
    expect(events[0]?.payload).toMatchObject({
      listId: list.id,
      sharedWithUserId: sharee,
      removedByUserId: owner,
      reason: "removed",
    });
  });

  it("marks a removal by the sharee as left", async () => {
    const list = await createPersonalList();
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    await removeListShare(db.db, shareeActor, list.id, sharee);

    expect((await removedEvents())[0]?.payload).toMatchObject({
      removedByUserId: sharee,
      reason: "left",
    });
  });

  it("keeps counting the share version after a removal and a new share", async () => {
    const list = await createPersonalList();
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });
    await removeListShare(db.db, ownerActor, list.id, sharee);

    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    expect((await addedEvents()).map((event) => event.source_version)).toEqual([1, 2]);
    expect((await removedEvents())[0]?.source_version).toBe(1);
  });

  it("publishes no share event when the share is refused", async () => {
    const list = await createPersonalList();

    await shareList(db.db, shareeActor, list.id, { sharedWithUserId: owner, accessType: "view" });

    expect(await addedEvents()).toEqual([]);
  });
});
