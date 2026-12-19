// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { familyMemberRemovedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readListShareRecipients } from "../../../test/read-list-share-recipients.js";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createList } from "../../application/create-list.js";
import { getList } from "../../application/get-list.js";
import { shareList } from "../../application/shares/share-list.js";
import type { ListsActor } from "../../types.js";
import { registerFamilyMembershipSubscribers } from "./register-family-membership-subscribers.js";

describe("shares made by a member who leaves the family", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const doraId = randomUUID();
  const familyId = randomUUID();
  const familyOwner = { ownerUserId: null, ownerFamilyId: familyId };
  const as = (userId: string): ListsActor => ({ userId, familyId });

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    for (const [id, name] of [
      [annaId, "Anna"],
      [benId, "Ben"],
      [caraId, "Cara"],
      [doraId, "Dora"],
    ] as const) {
      await seedUserDirectory(db.admin, id, name);
    }
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const publishLeave = (userId: string, sourceVersion = 2) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(client, familyMemberRemovedV1, { familyId, sourceVersion }, { userId }),
    );

  const deliver = async (): Promise<void> => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const familyList = async (): Promise<string> => {
    const list = await createList(db.db, as(annaId), familyOwner, {
      scope: "family",
      title: "Groceries",
      listType: "shopping",
    });
    await shareList(db.db, as(benId), list.id, { sharedWithUserId: caraId, accessType: "view" });
    await shareList(db.db, as(annaId), list.id, { sharedWithUserId: doraId, accessType: "view" });
    return list.id;
  };

  it("deletes only the shares the member made in that family", async () => {
    const listId = await familyList();

    await publishLeave(benId);
    await deliver();

    expect(await readListShareRecipients(db.admin, listId)).toEqual([doraId]);
  });

  it("keeps the family list for the members who stay and removes it for the former member", async () => {
    const listId = await familyList();
    expect(await getList(db.db, as(benId), listId)).toMatchObject({ outcome: "found" });

    await publishLeave(benId);
    await deliver();

    expect(await getList(db.db, as(benId), listId)).toEqual({ outcome: "not-found" });
    expect(await getList(db.db, as(annaId), listId)).toMatchObject({ outcome: "found" });
  });

  it("drops the access of a sharee whose only share came from the former member", async () => {
    const listId = await familyList();
    expect(await getList(db.db, as(caraId), listId)).toMatchObject({ outcome: "found" });

    await publishLeave(benId);
    await deliver();

    expect(await getList(db.db, as(caraId), listId)).toEqual({ outcome: "not-found" });
  });

  it("publishes a removal for each deleted share, without a remover", async () => {
    const listId = await familyList();

    await publishLeave(benId);
    await deliver();

    const removals = await readOutboxEvents(db.admin, "list-share-removed-v1");
    expect(removals).toHaveLength(1);
    expect(removals[0]?.payload).toEqual({
      listId,
      ownerUserId: null,
      ownerFamilyId: familyId,
      sharedWithUserId: caraId,
      removedByUserId: null,
      reason: "sharer-left",
    });
  });

  it("leaves the personal shares of the former member alone", async () => {
    const personal = await createList(
      db.db,
      { userId: benId, familyId: null },
      { ownerUserId: benId, ownerFamilyId: null },
      { scope: "personal", title: "Mine", listType: "shopping" },
    );
    await shareList(db.db, { userId: benId, familyId: null }, personal.id, {
      sharedWithUserId: caraId,
      accessType: "view",
    });
    await publishLeave(benId);

    await deliver();

    expect(await readListShareRecipients(db.admin, personal.id)).toEqual([caraId]);
  });

  it("does nothing more when the event is delivered again", async () => {
    const listId = await familyList();
    await publishLeave(benId);
    await deliver();

    await db.admin.query("DELETE FROM outbox.subscriber_cursor");
    await deliver();

    expect(await readListShareRecipients(db.admin, listId)).toEqual([doraId]);
  });
});
