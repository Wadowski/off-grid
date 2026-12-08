// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { setNoteFlag } from "./set-note-flag.js";

describe("setNoteFlag", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const caraId = randomUUID();
  const benId = randomUUID();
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
      {
        scope: "personal",
        folderId: null,
        title: "Gift ideas",
        content: "",
        color: null,
      },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const versionOf = async (noteId: string): Promise<number> => {
    const { rows } = await db.admin.query<{ version: number }>(
      "SELECT version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    return rows[0]?.version ?? 0;
  };

  const updatedEvents = async (): Promise<number> => {
    const { rows } = await db.admin.query(
      "SELECT 1 FROM outbox.event WHERE type = 'note-updated-v1'",
    );
    return rows.length;
  };

  it("pins a note, raises its version by one and publishes note-updated-v1", async () => {
    const noteId = await personalNote();

    const outcome = await setNoteFlag(db.db, anna, noteId, "pinned", true);

    expect(outcome).toMatchObject({ outcome: "found", value: { pinned: true, version: 2 } });
    expect(await updatedEvents()).toBe(1);
  });

  it("changes nothing when the flag already has the value asked for", async () => {
    const noteId = await personalNote();
    await setNoteFlag(db.db, anna, noteId, "archived", true);

    const outcome = await setNoteFlag(db.db, anna, noteId, "archived", true);

    expect(outcome).toMatchObject({ outcome: "found", value: { archived: true, version: 2 } });
    expect(await versionOf(noteId)).toBe(2);
    expect(await updatedEvents()).toBe(1);
  });

  it("answers not-found for a note the person cannot see", async () => {
    const noteId = await personalNote();

    expect(
      await setNoteFlag(db.db, { userId: benId, familyId: null }, noteId, "pinned", true),
    ).toEqual({
      outcome: "not-found",
    });
    expect(await versionOf(noteId)).toBe(1);
  });

  it("refuses a flag change from a person with view access", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    expect(
      await setNoteFlag(db.db, { userId: caraId, familyId: null }, noteId, "pinned", true),
    ).toEqual({
      outcome: "forbidden",
    });
    expect(await versionOf(noteId)).toBe(1);
  });

  it("refuses a flag change from a person with edit access to a personal note", async () => {
    const noteId = await personalNote();
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, caraId, annaId],
    );

    expect(
      await setNoteFlag(db.db, { userId: caraId, familyId: null }, noteId, "archived", true),
    ).toEqual({ outcome: "forbidden" });
    expect(await versionOf(noteId)).toBe(1);
  });

  it("lets a current family member change the flag of a family note", async () => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Shopping", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }

    const result = await setNoteFlag(
      db.db,
      { userId: benId, familyId },
      outcome.value.id,
      "pinned",
      true,
    );

    expect(result).toMatchObject({ outcome: "found", value: { pinned: true } });
  });
});
