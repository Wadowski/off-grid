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
import { shareNote } from "./share-note.js";
import { updateNoteShare } from "./update-note-share.js";

describe("updateNoteShare", { timeout: 60_000 }, () => {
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
    await seedFamilyAdmin(db.admin, familyId, doraId, false);
  });

  const addedEvents = () => readOutboxEvents(db.admin, "note-share-added-v1");

  const personalShare = async () => {
    const noteId = await seedNote(db.db, anna, personalOwner);
    await shareNote(db.db, anna, noteId, { sharedWithUserId: benId, accessType: "view" });
    return noteId;
  };

  it("lets the owner change the level and publishes the added event with a higher version", async () => {
    const noteId = await personalShare();

    const outcome = await updateNoteShare(db.db, anna, noteId, benId, "edit");

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { accessType: "edit", sharedWithDisplayName: "Ben", version: 2 },
    });
    expect((await addedEvents()).map((event) => event.source_version)).toEqual([1, 2]);
  });

  it("answers with the share and publishes nothing when the level is the same", async () => {
    const noteId = await personalShare();

    const outcome = await updateNoteShare(db.db, anna, noteId, benId, "view");

    expect(outcome).toMatchObject({ outcome: "found", value: { accessType: "view", version: 1 } });
    expect(await addedEvents()).toHaveLength(1);
  });

  it("lets the member who made the share and a family admin change it, but not another member", async () => {
    const noteId = await seedNote(db.db, inFamily(annaId), familyOwner, "Weekly menu");
    await shareNote(db.db, inFamily(doraId), noteId, {
      sharedWithUserId: caraId,
      accessType: "view",
    });
    await seedFamilyMember(db.admin, familyId, benId, true);

    const byOtherMember = await updateNoteShare(db.db, inFamily(benId), noteId, caraId, "edit");
    const byAdmin = await updateNoteShare(db.db, inFamily(annaId), noteId, caraId, "edit");
    const bySharer = await updateNoteShare(db.db, inFamily(doraId), noteId, caraId, "view");

    expect(byOtherMember).toEqual({ outcome: "forbidden" });
    expect(byAdmin).toMatchObject({ outcome: "found", value: { accessType: "edit" } });
    expect(bySharer).toMatchObject({ outcome: "found", value: { accessType: "view" } });
  });

  it("answers forbidden to a person who only holds a share", async () => {
    const noteId = await personalShare();

    expect(await updateNoteShare(db.db, ben, noteId, benId, "edit")).toEqual({
      outcome: "forbidden",
    });
  });

  it("answers not found for a missing share and for a note the caller cannot see", async () => {
    const noteId = await personalShare();

    expect(await updateNoteShare(db.db, anna, noteId, caraId, "edit")).toEqual({
      outcome: "not-found",
    });
    expect(
      await updateNoteShare(db.db, { userId: caraId, familyId: null }, noteId, benId, "edit"),
    ).toEqual({ outcome: "not-found" });
  });
});
