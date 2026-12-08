// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { VersionConflictError } from "../errors/version-conflict-error.js";
import { createNote } from "./create-note.js";
import { toggleNoteTodo } from "./toggle-note-todo.js";

describe("toggleNoteTodo", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const packingContent = "- [ ] Passport\n- [x] Socks";

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
  });

  const personalNote = async (content: string): Promise<string> => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId: null },
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Packing", content, color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const tickAsAnna = (noteId: string, index: number, checked: boolean, expectedVersion = 1) =>
    toggleNoteTodo(db.db, { userId: annaId, familyId: null }, noteId, index, {
      checked,
      expectedVersion,
    });

  const storedContent = async (noteId: string): Promise<string> => {
    const stored = await db.admin.query<{ content: string }>(
      "SELECT content FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    return stored.rows[0]?.content ?? "";
  };

  const noteUpdatedEvents = async (): Promise<number> => {
    const events = await db.admin.query(
      "SELECT 1 FROM outbox.event WHERE type = 'note-updated-v1'",
    );
    return events.rows.length;
  };

  it("ticks one item, raises the version, recomputes the counts and publishes note-updated-v1", async () => {
    const noteId = await personalNote(packingContent);

    const outcome = await tickAsAnna(noteId, 0, true);

    expect(outcome).toMatchObject({
      outcome: "found",
      value: {
        version: 2,
        content: "- [x] Passport\n- [x] Socks",
        openTodoCount: 0,
        totalTodoCount: 2,
      },
    });
    expect(await noteUpdatedEvents()).toBe(1);
  });

  it("refuses a toggle with a stale version and keeps the stored text", async () => {
    const noteId = await personalNote(packingContent);
    await tickAsAnna(noteId, 0, true);

    await expect(tickAsAnna(noteId, 1, true, 1)).rejects.toBeInstanceOf(VersionConflictError);
    await expect(tickAsAnna(noteId, 1, true, 1)).rejects.toMatchObject({ currentVersion: 2 });
    expect(await storedContent(noteId)).toBe("- [x] Passport\n- [x] Socks");
  });

  it("answers not found for an index past the last item", async () => {
    const noteId = await personalNote(packingContent);

    expect(await tickAsAnna(noteId, 2, true)).toEqual({ outcome: "not-found" });
  });

  it("changes nothing when the item already has the requested state", async () => {
    const noteId = await personalNote(packingContent);

    const outcome = await tickAsAnna(noteId, 1, true);

    expect(outcome).toMatchObject({ outcome: "found", value: { version: 1 } });
    expect(await storedContent(noteId)).toBe(packingContent);
    expect(await noteUpdatedEvents()).toBe(0);
  });

  it("hides a personal note from someone who cannot see it", async () => {
    const noteId = await personalNote(packingContent);

    const outcome = await toggleNoteTodo(db.db, { userId: caraId, familyId: null }, noteId, 0, {
      checked: true,
      expectedVersion: 1,
    });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("hides a trashed note", async () => {
    const noteId = await personalNote(packingContent);
    await db.admin.query("UPDATE notes.note SET deleted_at = now() WHERE note_id = $1", [noteId]);

    expect(await tickAsAnna(noteId, 0, true)).toEqual({ outcome: "not-found" });
  });

  it("refuses a toggle from a person with view access", async () => {
    const noteId = await personalNote(packingContent);
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    const outcome = await toggleNoteTodo(db.db, { userId: caraId, familyId: null }, noteId, 0, {
      checked: true,
      expectedVersion: 1,
    });

    expect(outcome).toEqual({ outcome: "forbidden" });
  });

  it("lets a family member tick an item of a family note", async () => {
    const created = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Shopping", content: packingContent, color: null },
    );
    if (created.outcome !== "found") {
      throw new Error("seed note was not created");
    }

    const outcome = await toggleNoteTodo(db.db, { userId: benId, familyId }, created.value.id, 0, {
      checked: true,
      expectedVersion: 1,
    });

    expect(outcome).toMatchObject({ outcome: "found", value: { version: 2, openTodoCount: 0 } });
  });
});
