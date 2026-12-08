// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { DAY_MS } from "@offgrid/background-worker";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { purgeNote } from "./purge-note.js";
import { trashNote } from "./trash-note.js";

describe("purgeNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const anna = { userId: annaId, familyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const personalNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Gift ideas", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const familyNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Shopping", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const rowCount = async (noteId: string): Promise<number> => {
    const { rows } = await db.admin.query("SELECT 1 FROM notes.note WHERE note_id = $1", [noteId]);
    return rows.length;
  };

  const removedEvents = async (): Promise<{ payload: { version: number } }[]> => {
    const { rows } = await db.admin.query<{ payload: { version: number } }>(
      "SELECT payload FROM outbox.event WHERE type = 'note-removed-v1'",
    );
    return rows;
  };

  it("deletes a trashed note, cascades its shares and publishes note-removed-v1 at version plus one", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );
    await trashNote(db.db, anna, noteId);
    await truncateOutbox(db.admin);

    const outcome = await purgeNote(db.db, anna, noteId);

    expect(outcome).toEqual({ outcome: "purged" });
    expect(await rowCount(noteId)).toBe(0);
    const shares = await db.admin.query("SELECT 1 FROM notes.note_share WHERE note_id = $1", [
      noteId,
    ]);
    expect(shares.rows).toHaveLength(0);
    expect(await removedEvents()).toEqual([{ payload: expect.objectContaining({ version: 3 }) }]);
  });

  it("answers not-trashed for a live note the owner can organize", async () => {
    const noteId = await personalNote();

    const outcome = await purgeNote(db.db, anna, noteId);

    expect(outcome).toEqual({ outcome: "not-trashed" });
    expect(await rowCount(noteId)).toBe(1);
  });

  it("answers not-found for a second purge of the same note", async () => {
    const noteId = await personalNote();
    await trashNote(db.db, anna, noteId);
    await purgeNote(db.db, anna, noteId);

    const outcome = await purgeNote(db.db, anna, noteId);

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("purges a trashed note whose trash is older than the cutoff", async () => {
    const noteId = await personalNote();
    await trashNote(db.db, anna, noteId);
    await db.admin.query(
      "UPDATE notes.note SET deleted_at = now() - interval '40 days' WHERE note_id = $1",
      [noteId],
    );

    const outcome = await purgeNote(db.db, anna, noteId, new Date(Date.now() - 30 * DAY_MS));

    expect(outcome).toEqual({ outcome: "purged" });
    expect(await rowCount(noteId)).toBe(0);
  });

  it("keeps a note trashed after the cutoff, so a purge planned before a restore and re-trash does not remove it", async () => {
    const noteId = await personalNote();
    await trashNote(db.db, anna, noteId);

    const outcome = await purgeNote(db.db, anna, noteId, new Date(Date.now() - 30 * DAY_MS));

    expect(outcome).toEqual({ outcome: "not-found" });
    expect(await rowCount(noteId)).toBe(1);
  });

  it("lets a current family member purge a trashed family note", async () => {
    const noteId = await familyNote();
    await trashNote(db.db, { userId: benId, familyId }, noteId);

    const outcome = await purgeNote(db.db, { userId: benId, familyId }, noteId);

    expect(outcome).toEqual({ outcome: "purged" });
  });

  it("answers forbidden for a sharee with edit access to a live note", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, caraId, annaId],
    );

    const outcome = await purgeNote(db.db, { userId: caraId, familyId: null }, noteId);

    expect(outcome).toEqual({ outcome: "forbidden" });
  });

  it("answers not-found for a sharee, because a trashed note is invisible to them", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, caraId, annaId],
    );
    await trashNote(db.db, anna, noteId);

    const outcome = await purgeNote(db.db, { userId: caraId, familyId: null }, noteId);

    expect(outcome).toEqual({ outcome: "not-found" });
    expect(await rowCount(noteId)).toBe(1);
  });
});
