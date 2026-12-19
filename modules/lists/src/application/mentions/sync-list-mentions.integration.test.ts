// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { VersionConflictError } from "../errors/version-conflict-error.js";
import { createList } from "../create-list.js";
import { createListItem } from "../create-list-item.js";
import { getList } from "../get-list.js";
import { updateList } from "../update-list.js";
import { updateListItem } from "../update-list-item.js";

describe("list and item mentions", { timeout: 120_000 }, () => {
  let db: ListsTestDatabase;
  const familyId = randomUUID();
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const danId = randomUUID();
  const annaActor = { userId: annaId, familyId };
  const familyOwner = { ownerUserId: null, ownerFamilyId: familyId };

  const mentionedUserIdsOfList = async (listId: string): Promise<string[]> =>
    (
      await db.admin.query<{ mentioned_user_id: string }>(
        "SELECT mentioned_user_id FROM lists.list_mention WHERE list_id = $1 ORDER BY mentioned_user_id",
        [listId],
      )
    ).rows.map((row) => row.mentioned_user_id);

  const mentionedUserIdsOfItem = async (itemId: string): Promise<string[]> =>
    (
      await db.admin.query<{ mentioned_user_id: string }>(
        "SELECT mentioned_user_id FROM lists.item_mention WHERE item_id = $1 ORDER BY mentioned_user_id",
        [itemId],
      )
    ).rows.map((row) => row.mentioned_user_id);

  const createFamilyList = (title: string) =>
    createList(db.db, annaActor, familyOwner, {
      scope: "family",
      title,
      listType: "shopping",
    });

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedUserDirectory(db.admin, annaId, "Anna");
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, caraId, "Cara");
    await seedUserDirectory(db.admin, danId, "Dan");
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    await seedFamilyMember(db.admin, familyId, caraId, true);
  });

  it("stores a title mention for a family member and publishes one event for it", async () => {
    const list = await createFamilyList("Shopping for @Ben");

    expect(await mentionedUserIdsOfList(list.id)).toEqual([benId]);
    const events = await readOutboxEvents(db.admin, "list-mention-added-v1");
    expect(events.map((event) => event.payload)).toEqual([
      {
        listId: list.id,
        itemId: null,
        mentionedUserId: benId,
        mentionedByUserId: annaId,
        mentionedByDisplayName: "Anna",
      },
    ]);
  });

  it("replaces the title mention when the title changes and keeps rows that stay", async () => {
    const list = await createFamilyList("@Ben and @Cara");

    await updateList(db.db, annaActor, list.id, { title: "@Cara only", expectedVersion: 1 });

    expect(await mentionedUserIdsOfList(list.id)).toEqual([caraId]);
    const events = await readOutboxEvents(db.admin, "list-mention-added-v1");
    expect(events.map((event) => event.payload.mentionedUserId).sort()).toEqual(
      [benId, caraId].sort(),
    );
    expect(events).toHaveLength(2);
  });

  it("publishes nothing when the same mention is saved again", async () => {
    const list = await createFamilyList("@Ben");

    await updateList(db.db, annaActor, list.id, { title: "@Ben tomorrow", expectedVersion: 1 });

    expect(await readOutboxEvents(db.admin, "list-mention-added-v1")).toHaveLength(1);
    expect(await mentionedUserIdsOfList(list.id)).toEqual([benId]);
  });

  it("saves a list whose mentioned person is outside the audience without a row or an event", async () => {
    const list = await createFamilyList("@Dan");

    expect(list.title).toBe("@Dan");
    expect(await mentionedUserIdsOfList(list.id)).toEqual([]);
    expect(await readOutboxEvents(db.admin, "list-mention-added-v1")).toEqual([]);
  });

  it("never mentions the author", async () => {
    const list = await createFamilyList("@Anna");

    expect(await mentionedUserIdsOfList(list.id)).toEqual([]);
  });

  it("ignores a name that two people share", async () => {
    const twinId = randomUUID();
    await seedUserDirectory(db.admin, twinId, "Ben");
    await seedFamilyMember(db.admin, familyId, twinId, true);
    const list = await createFamilyList("@Ben");

    expect(await mentionedUserIdsOfList(list.id)).toEqual([]);
  });

  it("stores a mention in item text and replaces it when the text changes", async () => {
    const list = await createFamilyList("Groceries");
    const created = await createListItem(db.db, annaActor, list.id, {
      text: "@Ben, buy coffee",
      status: "to_buy",
    });
    if (created.outcome !== "found") {
      throw new Error("item was not created");
    }
    expect(await mentionedUserIdsOfItem(created.value.id)).toEqual([benId]);

    await updateListItem(db.db, annaActor, created.value.id, {
      expectedVersion: 1,
      text: "@Cara, buy coffee",
    });

    expect(await mentionedUserIdsOfItem(created.value.id)).toEqual([caraId]);
    const events = await readOutboxEvents(db.admin, "list-mention-added-v1");
    expect(events.map((event) => event.payload.itemId)).toEqual([
      created.value.id,
      created.value.id,
    ]);
  });

  it("publishes nothing and stores nothing when the save is refused by a stale version", async () => {
    const list = await createFamilyList("Groceries");

    const stale = updateList(db.db, annaActor, list.id, { title: "@Ben", expectedVersion: 9 });

    await expect(stale).rejects.toBeInstanceOf(VersionConflictError);
    expect(await mentionedUserIdsOfList(list.id)).toEqual([]);
    expect(await readOutboxEvents(db.admin, "list-mention-added-v1")).toEqual([]);
  });

  it("shows the active mentioned people on the list payload, sorted by display name", async () => {
    const list = await createFamilyList("@Cara and @Ben");

    const outcome = await getList(db.db, annaActor, list.id);

    expect(outcome).toMatchObject({
      outcome: "found",
      value: {
        mentions: [
          { userId: benId, displayName: "Ben" },
          { userId: caraId, displayName: "Cara" },
        ],
      },
    });
  });

  it("does not mention a person who is no longer active in the directory", async () => {
    const list = await createFamilyList("@Ben");
    await db.admin.query("UPDATE lists.user_directory SET active = false WHERE user_id = $1", [
      benId,
    ]);

    const outcome = await getList(db.db, annaActor, list.id);

    expect(outcome).toMatchObject({ outcome: "found", value: { mentions: [] } });
  });
});
