// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { familyMemberAddedV1, familyMemberRemovedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedNote } from "../../../test/seed-personal-note.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { shareNote } from "../../application/shares/share-note.js";
import type { NotesActor } from "../../types.js";
import { registerFamilyMembershipSubscribers } from "./register-family-membership-subscribers.js";

describe("shares made by a member who leaves the family", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const doraId = randomUUID();
  const familyId = randomUUID();
  const owner = { ownerUserId: null, ownerFamilyId: familyId };
  const as = (userId: string): NotesActor => ({ userId, familyId });

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    for (const [id, name] of [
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

  const sharesOf = async (noteId: string): Promise<string[]> => {
    const { rows } = await db.admin.query<{ shared_with_user_id: string }>(
      "SELECT shared_with_user_id FROM notes.note_share WHERE note_id = $1",
      [noteId],
    );
    return rows.map((row) => row.shared_with_user_id);
  };

  const sharedNote = async () => {
    const noteId = await seedNote(db.db, as(annaId), owner, "Weekly menu");
    await shareNote(db.db, as(benId), noteId, { sharedWithUserId: caraId, accessType: "view" });
    await shareNote(db.db, as(annaId), noteId, { sharedWithUserId: doraId, accessType: "view" });
    return noteId;
  };

  it("deletes the shares the member made, keeps the others and publishes sharer-left", async () => {
    const noteId = await sharedNote();
    await truncateOutbox(db.admin);
    await publishLeave(benId);

    await deliver();

    expect(await sharesOf(noteId)).toEqual([doraId]);
    const events = await readOutboxEvents(db.admin, "note-share-removed-v1");
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      source_version: 1,
      payload: {
        noteId,
        ownerFamilyId: familyId,
        ownerUserId: null,
        sharedWithUserId: caraId,
        removedByUserId: null,
        reason: "sharer-left",
      },
    });
  });

  it("publishes nothing more when the event is delivered again", async () => {
    await sharedNote();
    await publishLeave(benId);
    await deliver();

    await db.admin.query("DELETE FROM outbox.subscriber_cursor");
    await deliver();

    expect(await readOutboxEvents(db.admin, "note-share-removed-v1")).toHaveLength(1);
  });

  it("leaves the personal shares of the member alone", async () => {
    const personalId = await seedNote(
      db.db,
      { userId: benId, familyId: null },
      { ownerUserId: benId, ownerFamilyId: null },
    );
    await shareNote(db.db, { userId: benId, familyId: null }, personalId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });
    await publishLeave(benId);

    await deliver();

    expect(await sharesOf(personalId)).toEqual([caraId]);
  });

  it("skips a family with no remaining member", async () => {
    const lonelyFamily = randomUUID();
    await publishOwnedEventForFamily(lonelyFamily);

    await expect(deliver()).resolves.toBeUndefined();

    expect(await readOutboxEvents(db.admin, "note-share-removed-v1")).toHaveLength(0);
  });

  const publishOwnedEventForFamily = (id: string) =>
    withTransaction(db.pool, async (client) => {
      await publishOwnedEvent(
        client,
        familyMemberAddedV1,
        { familyId: id, sourceVersion: 1 },
        { userId: doraId, role: "member" },
      );
      await publishOwnedEvent(
        client,
        familyMemberRemovedV1,
        { familyId: id, sourceVersion: 2 },
        { userId: doraId },
      );
    });
});
