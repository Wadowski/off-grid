// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readOutboxEvents } from "../../../test/read-outbox-events.js";
import { seedFamilyAdmin } from "../../../test/seed-family-admin.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { seedNote } from "../../../test/seed-personal-note.js";
import { seedUserDirectory } from "../../../test/seed-user-directory.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import type { NotesActor } from "../../types.js";
import { removeNoteShare } from "./remove-note-share.js";
import { shareNote } from "./share-note.js";
import { updateNoteShare } from "./update-note-share.js";

describe("removeNoteShare", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const doraId = randomUUID();
  const familyId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };
  const ben: NotesActor = { userId: benId, familyId: null };
  const inFamily = (userId: string): NotesActor => ({ userId, familyId });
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
    await seedUserDirectory(db.admin, benId, "Ben");
    await seedUserDirectory(db.admin, caraId, "Cara");
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, doraId, true);
    await seedFamilyAdmin(db.admin, familyId, annaId, true);
  });

  const removedEvents = () => readOutboxEvents(db.admin, "note-share-removed-v1");

  const shareCount = async (noteId: string): Promise<number> => {
    const { rows } = await db.admin.query<{ n: number }>(
      "SELECT count(*)::int AS n FROM notes.note_share WHERE note_id = $1",
      [noteId],
    );
    return rows[0]?.n ?? 0;
  };

  const personalShared = async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);
    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "view" });
    await shareNote(db.db, anna, noteId, { sharedWithUserId: caraId, accessType: "view" });
    return noteId;
  };

  it("lets the owner remove a share and publishes the removal at the share version", async () => {
    const noteId = await personalShared();
    await updateNoteShare(db.db, anna, noteId, benId, "edit");

    const outcome = await removeNoteShare(db.db, anna, noteId, benId);

    expect(outcome).toEqual({ outcome: "removed" });
    expect(await shareCount(noteId)).toBe(1);
    const [event] = await removedEvents();
    expect(event?.source_version).toBe(2);
    expect(event?.payload).toEqual({
      noteId,
      ownerUserId: annaId,
      ownerFamilyId: null,
      sharedWithUserId: benId,
      removedByUserId: annaId,
      reason: "removed",
    });
  });

  it("lets a sharee leave and publishes the reason left", async () => {
    const noteId = await personalShared();

    const outcome = await removeNoteShare(db.db, ben, noteId, benId);

    expect(outcome).toEqual({ outcome: "removed" });
    expect((await removedEvents())[0]?.payload).toMatchObject({
      removedByUserId: benId,
      reason: "left",
    });
  });

  it("answers forbidden when a sharee removes the share of someone else, existing or not", async () => {
    const noteId = await personalShared();

    expect(await removeNoteShare(db.db, ben, noteId, caraId)).toEqual({ outcome: "forbidden" });
    expect(await removeNoteShare(db.db, ben, noteId, randomUUID())).toEqual({
      outcome: "forbidden",
    });
    expect(await shareCount(noteId)).toBe(2);
    expect(await removedEvents()).toHaveLength(0);
  });

  it("lets a family admin remove a share that a member made, and refuses a plain member", async () => {
    const noteId = await seedNote(db.db, inFamily(annaId), familyOwner, "Weekly menu");
    await shareNote(db.db, inFamily(doraId), noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });
    const eveId = randomUUID();
    await seedFamilyMember(db.admin, familyId, eveId, true);

    const byPlainMember = await removeNoteShare(db.db, inFamily(eveId), noteId, caraId);
    const byAdmin = await removeNoteShare(db.db, inFamily(annaId), noteId, caraId);

    expect(byPlainMember).toEqual({ outcome: "forbidden" });
    expect(byAdmin).toEqual({ outcome: "removed" });
  });

  it("keeps the source version rising when a share is removed and added again", async () => {
    const noteId = await personalShared();
    await removeNoteShare(db.db, anna, noteId, benId);

    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "view" });

    const added = await readOutboxEvents(db.admin, "note-share-added-v1");
    expect(added.filter((event) => event.payload.sharedWithUserId === benId)).toHaveLength(2);
    expect(
      added
        .filter((event) => event.payload.sharedWithUserId === benId)
        .map((event) => event.source_version),
    ).toEqual([1, 2]);
  });

  it("answers not found for a missing share and for an invisible note", async () => {
    const noteId = await personalShared();

    expect(await removeNoteShare(db.db, anna, noteId, randomUUID())).toEqual({
      outcome: "not-found",
    });
    expect(
      await removeNoteShare(db.db, { userId: randomUUID(), familyId: null }, noteId, benId),
    ).toEqual({ outcome: "not-found" });
  });
});
