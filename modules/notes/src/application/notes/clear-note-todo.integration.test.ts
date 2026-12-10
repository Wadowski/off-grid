// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { clearNoteTodo } from "./clear-note-todo.js";
import { createNote } from "./create-note.js";
import { setNoteTodo } from "./set-note-todo.js";

describe("clearNoteTodo", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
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
  });

  const personalNote = async (): Promise<string> => {
    const outcome = await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title: "Tax return", content: "", color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  it("removes the flag and the end date and raises the version by one", async () => {
    const noteId = await personalNote();
    await setNoteTodo(db.db, anna, noteId, "2026-12-20");

    const outcome = await clearNoteTodo(db.db, anna, noteId);

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { todo: false, todoDueOn: null, version: 3 },
    });
  });

  it("changes nothing when the note is not a to-do", async () => {
    const noteId = await personalNote();

    const outcome = await clearNoteTodo(db.db, anna, noteId);

    expect(outcome).toMatchObject({ outcome: "found", value: { todo: false, version: 1 } });
  });

  it("answers not-found for a person who cannot see the note", async () => {
    const noteId = await personalNote();
    await setNoteTodo(db.db, anna, noteId, null);

    expect(await clearNoteTodo(db.db, { userId: benId, familyId: null }, noteId)).toEqual({
      outcome: "not-found",
    });
  });
});
