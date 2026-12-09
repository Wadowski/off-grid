// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedNote } from "../../../test/seed-personal-note.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import type { NotesActor } from "../../types.js";
import { shareNote } from "./share-note.js";
import { trashNote } from "../notes/trash-note.js";

describe("shareNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const strangerId = randomUUID();
  const familyId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };
  const annaInFamily: NotesActor = { userId: annaId, familyId };
  const personalOwner = { ownerUserId: annaId, ownerFamilyId: null };
  const familyOwner = { ownerUserId: null, ownerFamilyId: familyId };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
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
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const addedEvents = () => readOutboxEvents(db.admin, "note-share-added-v1");

  it("creates a share and publishes note-share-added-v1 at version 1 without title or text", async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);

    const outcome = await shareNote(db.db, anna, noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });

    expect(outcome).toMatchObject({
      outcome: "created",
      value: { sharedWithUserId: caraId, sharedWithDisplayName: "Cara", accessType: "view" },
    });
    const [event] = await addedEvents();
    expect(event?.source_version).toBe(1);
    expect(event?.payload).toEqual({
      noteId,
      ownerUserId: annaId,
      ownerFamilyId: null,
      sharedWithUserId: caraId,
      sharedByUserId: annaId,
      accessType: "view",
    });
  });

  it("answers unchanged and publishes nothing when the person already has the same level", async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);
    await shareNote(db.db, anna, noteId, { sharedWithUserId: caraId, accessType: "view" });

    const outcome = await shareNote(db.db, anna, noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });

    expect(outcome.outcome).toBe("unchanged");
    expect(await addedEvents()).toHaveLength(1);
  });

  it("treats another level as a change and publishes the added event again with a higher version", async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);
    await shareNote(db.db, anna, noteId, { sharedWithUserId: caraId, accessType: "view" });

    const outcome = await shareNote(db.db, anna, noteId, {
      sharedWithUserId: caraId,
      accessType: "edit",
    });

    expect(outcome).toMatchObject({ outcome: "changed", value: { accessType: "edit" } });
    expect((await addedEvents()).map((event) => event.source_version)).toEqual([1, 2]);
  });

  it("refuses the caller, an unknown person and a family member of a family note alike", async () => {
    const personalId = await seedNote(db.db, anna, personalOwner);
    const familyNoteId = await seedNote(db.db, annaInFamily, familyOwner, "Weekly menu");

    const outcomes = [
      await shareNote(db.db, anna, personalId, { sharedWithUserId: annaId, accessType: "view" }),
      await shareNote(db.db, anna, personalId, {
        sharedWithUserId: strangerId,
        accessType: "view",
      }),
      await shareNote(db.db, annaInFamily, familyNoteId, {
        sharedWithUserId: benId,
        accessType: "view",
      }),
    ];

    expect(outcomes).toEqual([
      { outcome: "target-refused" },
      { outcome: "target-refused" },
      { outcome: "target-refused" },
    ]);
    expect(await addedEvents()).toHaveLength(0);
  });

  it("lets a family member share a family note with an outsider", async () => {
    const noteId = await seedNote(db.db, annaInFamily, familyOwner, "Weekly menu");

    const outcome = await shareNote(db.db, { userId: benId, familyId }, noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });

    expect(outcome).toMatchObject({ outcome: "created", value: { sharedByUserId: benId } });
    expect((await addedEvents())[0]?.payload).toMatchObject({ ownerFamilyId: familyId });
  });

  it("refuses a family member's target check without the family header too", async () => {
    const noteId = await seedNote(db.db, annaInFamily, familyOwner, "Weekly menu");

    const outcome = await shareNote(db.db, { userId: annaId, familyId: null }, noteId, {
      sharedWithUserId: benId,
      accessType: "view",
    });

    expect(outcome).toEqual({ outcome: "target-refused" });
  });

  it("answers forbidden to a person who holds a view or an edit share", async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);
    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "view" });
    const ben: NotesActor = { userId: benId, familyId: null };

    const asViewer = await shareNote(db.db, ben, noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });
    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "edit" });
    const asEditor = await shareNote(db.db, ben, noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });

    expect(asViewer).toEqual({ outcome: "forbidden" });
    expect(asEditor).toEqual({ outcome: "forbidden" });
  });

  it("answers not found for a note the caller cannot see and for a trashed note", async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);

    const asStranger = await shareNote(db.db, { userId: caraId, familyId: null }, noteId, {
      sharedWithUserId: benId,
      accessType: "view",
    });
    await trashNote(db.db, anna, noteId);
    const whenTrashed = await shareNote(db.db, anna, noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });

    expect(asStranger).toEqual({ outcome: "not-found" });
    expect(whenTrashed).toEqual({ outcome: "not-found" });
  });
});
