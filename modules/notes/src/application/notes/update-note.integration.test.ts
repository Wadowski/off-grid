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
import { updateNote } from "./update-note.js";

describe("updateNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();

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
      { scope: "personal", folderId: null, title: "Gift ideas", content, color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const saveAsAnna = (noteId: string, expectedVersion: number, content: string) =>
    updateNote(db.db, { userId: annaId, familyId: null }, noteId, { expectedVersion, content });

  it("saves the content, raises the version and replaces the tags", async () => {
    const noteId = await personalNote("Sunday #recipes");

    const outcome = await saveAsAnna(noteId, 1, "Sunday #weekend");

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { version: 2, content: "Sunday #weekend", tags: ["weekend"] },
    });
    const tags = await db.admin.query("SELECT tag FROM notes.note_tag WHERE note_id = $1", [
      noteId,
    ]);
    expect(tags.rows).toEqual([{ tag: "weekend" }]);
  });

  it("publishes note-updated-v1 without the content or the tags", async () => {
    const noteId = await personalNote("Wooden spoon");

    await saveAsAnna(noteId, 1, "Wooden spoon and a scarf");

    const events = await db.admin.query<{ type: string; payload: Record<string, unknown> }>(
      "SELECT type, payload FROM outbox.event WHERE type = 'note-updated-v1'",
    );
    expect(events.rows).toHaveLength(1);
    expect(events.rows[0]?.payload).toMatchObject({
      noteId,
      version: 2,
      pinned: false,
      archived: false,
    });
    expect(Object.keys(events.rows[0]?.payload ?? {})).not.toContain("content");
    expect(Object.keys(events.rows[0]?.payload ?? {})).not.toContain("tags");
  });

  it("refuses a save with a stale version and keeps the stored text", async () => {
    const noteId = await personalNote("Wooden spoon");
    await saveAsAnna(noteId, 1, "Wooden spoon and a scarf");

    await expect(saveAsAnna(noteId, 1, "Wooden spoon and a lamp")).rejects.toMatchObject({
      currentVersion: 2,
    });
    await expect(saveAsAnna(noteId, 1, "x")).rejects.toBeInstanceOf(VersionConflictError);
    const stored = await db.admin.query("SELECT content FROM notes.note WHERE note_id = $1", [
      noteId,
    ]);
    expect(stored.rows).toEqual([{ content: "Wooden spoon and a scarf" }]);
  });

  it("lets only one of two concurrent saves with the same version succeed", async () => {
    const noteId = await personalNote("Wooden spoon");

    const results = await Promise.allSettled([
      saveAsAnna(noteId, 1, "first"),
      saveAsAnna(noteId, 1, "second"),
    ]);

    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    const stored = await db.admin.query<{ content: string; version: number }>(
      "SELECT content, version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    expect(stored.rows[0]?.version).toBe(2);
  });

  it("lets a family member edit a family note", async () => {
    const outcome = await createNote(
      db.db,
      { userId: annaId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Weekly menu", content: "Pasta", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }

    const saved = await updateNote(db.db, { userId: benId, familyId }, outcome.value.id, {
      expectedVersion: 1,
      content: "Pasta and salad",
    });

    expect(saved).toMatchObject({ outcome: "found", value: { version: 2, access: "edit" } });
  });

  it("hides a personal note from someone who cannot see it", async () => {
    const noteId = await personalNote("Wooden spoon");

    const outcome = await updateNote(db.db, { userId: caraId, familyId: null }, noteId, {
      expectedVersion: 1,
      content: "changed",
    });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("refuses a save from a person with view access", async () => {
    const noteId = await personalNote("Wooden spoon");
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'view', $3, $3)",
      [noteId, caraId, annaId],
    );

    const outcome = await updateNote(db.db, { userId: caraId, familyId: null }, noteId, {
      expectedVersion: 1,
      content: "changed",
    });

    expect(outcome).toEqual({ outcome: "forbidden" });
  });

  it("writes nothing and no event when the save fails in the database", async () => {
    const noteId = await personalNote("Wooden spoon");

    await expect(saveAsAnna(noteId, 1, "x".repeat(200001))).rejects.toThrow();

    const stored = await db.admin.query<{ content: string; version: number }>(
      "SELECT content, version FROM notes.note WHERE note_id = $1",
      [noteId],
    );
    expect(stored.rows).toEqual([{ content: "Wooden spoon", version: 1 }]);
    const events = await db.admin.query(
      "SELECT type FROM outbox.event WHERE type = 'note-updated-v1'",
    );
    expect(events.rows).toEqual([]);
  });

  it("recomputes the counts on a content save and keeps them when the content is not sent", async () => {
    const noteId = await personalNote("- [ ] Passport");
    await saveAsAnna(noteId, 1, "- [x] Passport\n- [ ] Charger");
    const countsOf = () =>
      db.admin.query(
        "SELECT open_todo_count, total_todo_count FROM notes.note WHERE note_id = $1",
        [noteId],
      );
    expect((await countsOf()).rows).toEqual([{ open_todo_count: 1, total_todo_count: 2 }]);

    await updateNote(db.db, { userId: annaId, familyId: null }, noteId, {
      expectedVersion: 2,
      color: "teal",
    });

    expect((await countsOf()).rows).toEqual([{ open_todo_count: 1, total_todo_count: 2 }]);
  });
});
