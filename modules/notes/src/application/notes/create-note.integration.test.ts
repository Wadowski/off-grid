// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";

describe("createNote", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const userId = randomUUID();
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
  });

  it("creates a personal note at version 1 that the caller manages, with its tags and an event", async () => {
    const outcome = await createNote(
      db.db,
      { userId, familyId: null },
      { ownerUserId: userId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Pancakes",
        content: "Sunday #recipes",
        color: null,
      },
    );

    expect(outcome.outcome).toBe("found");
    if (outcome.outcome !== "found") {
      return;
    }
    expect(outcome.value).toMatchObject({
      title: "Pancakes",
      version: 1,
      access: "manage",
      tags: ["recipes"],
      ownerUserId: userId,
      ownerFamilyId: null,
    });
    const tags = await db.admin.query("SELECT tag FROM notes.note_tag WHERE note_id = $1", [
      outcome.value.id,
    ]);
    expect(tags.rows).toEqual([{ tag: "recipes" }]);
    const events = await db.admin.query<{ type: string; payload: { noteId: string } }>(
      "SELECT type, payload FROM outbox.event",
    );
    expect(events.rows).toEqual([
      expect.objectContaining({
        type: "note-created-v1",
        payload: expect.objectContaining({ noteId: outcome.value.id }),
      }),
    ]);
  });

  it("creates a family note owned by the active family with edit access", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);

    const outcome = await createNote(
      db.db,
      { userId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", folderId: null, title: "Weekly menu", content: "Pasta", color: "teal" },
    );

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { ownerFamilyId: familyId, access: "edit", color: "teal" },
    });
  });

  it("does not put a note into a folder of another owner", async () => {
    const foreignFolderId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'Private')",
      [foreignFolderId, randomUUID()],
    );

    const outcome = await createNote(
      db.db,
      { userId, familyId: null },
      { ownerUserId: userId, ownerFamilyId: null },
      { scope: "personal", folderId: foreignFolderId, title: "Pancakes", content: "", color: null },
    );

    expect(outcome).toEqual({ outcome: "not-found" });
    const notes = await db.admin.query("SELECT note_id FROM notes.note");
    expect(notes.rows).toEqual([]);
  });

  it("stores the open and total checklist counts, leaving out items in code", async () => {
    const outcome = await createNote(
      db.db,
      { userId, familyId: null },
      { ownerUserId: userId, ownerFamilyId: null },
      {
        scope: "personal",
        folderId: null,
        title: "Packing",
        content: "- [ ] Passport\n- [x] Socks\n```\n- [ ] not counted\n```",
        color: null,
      },
    );

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { openTodoCount: 1, totalTodoCount: 2 },
    });
    const stored = await db.admin.query("SELECT open_todo_count, total_todo_count FROM notes.note");
    expect(stored.rows).toEqual([{ open_todo_count: 1, total_todo_count: 2 }]);
  });
});
