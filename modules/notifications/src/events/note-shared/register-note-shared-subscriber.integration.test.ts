// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteShareAddedV1, noteShareRemovedV1, userCreatedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { startNotificationsTestDatabase } from "../../../test/start-notifications-test-database.js";
import type { NotificationsTestDatabase } from "../../../test/types.js";
import { registerNoteSharedSubscriber } from "./register-note-shared-subscriber.js";
import { registerUserNameSubscribers } from "../user-names/register-user-name-subscribers.js";

describe("note shared notice", { timeout: 60_000 }, () => {
  let db: NotificationsTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const noteId = randomUUID();

  beforeAll(async () => {
    db = await startNotificationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const deliver = async (): Promise<void> => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    const context = {
      eventBus: bus,
      db: db.db,
      logger: { error: vi.fn() } as never,
      currentUserId: () => null,
      verifySession: async () => null,
    };
    registerUserNameSubscribers(context);
    registerNoteSharedSubscriber(context, []);
    await bus.deliverPending();
  };

  const annaExists = () =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        userCreatedV1,
        { userId: annaId, sourceVersion: 1 },
        { userId: annaId, displayName: "Anna" },
      ),
    );

  const shareAdded = (sourceVersion: number, accessType: "view" | "edit") =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        noteShareAddedV1,
        { userId: annaId, sourceVersion },
        {
          noteId,
          ownerUserId: annaId,
          ownerFamilyId: null,
          sharedWithUserId: benId,
          sharedByUserId: annaId,
          accessType,
        },
      ),
    );

  const shareRemoved = (sourceVersion: number) =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        noteShareRemovedV1,
        { userId: annaId, sourceVersion },
        {
          noteId,
          ownerUserId: annaId,
          ownerFamilyId: null,
          sharedWithUserId: benId,
          removedByUserId: annaId,
          reason: "removed",
        },
      ),
    );

  const inboxOf = async (userId: string) => {
    const { rows } = await db.admin.query<{ type: string; data: Record<string, string> }>(
      "SELECT type, data FROM notifications.notification WHERE user_id = $1",
      [userId],
    );
    return rows;
  };

  it("writes one unread notice for the person, naming the sharer and carrying no title", async () => {
    await annaExists();
    await shareAdded(1, "view");

    await deliver();

    expect(await inboxOf(benId)).toEqual([
      {
        type: "note-shared",
        data: { noteId, sharedByUserId: annaId, sharedByDisplayName: "Anna" },
      },
    ]);
    expect(await inboxOf(annaId)).toEqual([]);
  });

  it("writes no second notice for a repeated delivery or a level change", async () => {
    await annaExists();
    await shareAdded(1, "view");
    await deliver();

    await db.admin.query("DELETE FROM outbox.subscriber_cursor");
    await deliver();
    await shareAdded(2, "edit");
    await deliver();

    expect(await inboxOf(benId)).toHaveLength(1);
  });

  it("writes no notice when a share is removed", async () => {
    await annaExists();
    await shareAdded(1, "view");
    await deliver();
    await db.admin.query("TRUNCATE notifications.notification");

    await shareRemoved(1);
    await deliver();

    expect(await inboxOf(benId)).toEqual([]);
  });

  it("still writes the notice with an empty name when the sharer name is not known yet", async () => {
    await shareAdded(1, "view");

    await deliver();

    expect(await inboxOf(benId)).toEqual([
      expect.objectContaining({ data: expect.objectContaining({ sharedByDisplayName: "" }) }),
    ]);
  });
});
