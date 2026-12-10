// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { noteListQuerySchema } from "@offgrid/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNote } from "./create-note.js";
import { listNotes } from "./list-notes.js";
import { setNoteTodo } from "./set-note-todo.js";

describe("listNotes with the to-do filter and the due sort", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const anna = { userId: annaId, familyId: null };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
  });

  const personalNote = async (title: string, content = ""): Promise<string> => {
    const outcome = await createNote(
      db.db,
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      { scope: "personal", folderId: null, title, content, color: null },
    );
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const todo = async (title: string, dueOn: string | null, content = ""): Promise<void> => {
    const noteId = await personalNote(title, content);
    await setNoteTodo(db.db, anna, noteId, dueOn);
  };

  const query = (overrides: Record<string, unknown> = {}) =>
    noteListQuerySchema.parse({ todo: "true", sort: "due", direction: "asc", ...overrides });

  const titlesOf = async (options: Record<string, unknown> = {}) => {
    const outcome = await listNotes(db.db, anna, query(options));
    if (outcome.outcome !== "found") {
      throw new Error(`list failed: ${outcome.outcome}`);
    }
    return { titles: outcome.value.items.map((item) => item.title), page: outcome.value };
  };

  it("lists to-dos by end date, then undated, then newest update", async () => {
    await todo("Undated", null);
    await todo("Later", "2027-01-10");
    await todo("Soon", "2026-12-15");

    const { titles } = await titlesOf();

    expect(titles).toEqual(["Soon", "Later", "Undated"]);
  });

  it("reverses only the end date order with direction desc and keeps undated last", async () => {
    await todo("Undated", null);
    await todo("Later", "2027-01-10");
    await todo("Soon", "2026-12-15");

    const { titles } = await titlesOf({ direction: "desc" });

    expect(titles).toEqual(["Later", "Soon", "Undated"]);
  });

  it("puts an overdue to-do before an upcoming one", async () => {
    await todo("Next week", "2026-12-18");
    await todo("Old form", "2026-11-01");

    const { titles } = await titlesOf();

    expect(titles).toEqual(["Old form", "Next week"]);
  });

  it("pages across the end date boundary without repeating or skipping a note", async () => {
    for (const title of ["A", "B", "C"]) {
      await todo(title, "2026-12-15");
    }
    for (const title of ["D", "E"]) {
      await todo(title, "2026-12-16");
    }

    const first = await titlesOf({ limit: "2" });
    const second = await titlesOf({ limit: "2", cursor: first.page.nextCursor ?? undefined });
    const third = await titlesOf({ limit: "2", cursor: second.page.nextCursor ?? undefined });

    expect(first.titles).toHaveLength(2);
    expect(second.titles).toHaveLength(2);
    expect(third.titles).toHaveLength(1);
    expect([...first.titles, ...second.titles, ...third.titles].sort()).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
    ]);
    expect(third.page.nextCursor).toBeNull();
  });

  it("leaves out notes that are not to-dos, trashed to-dos and archived to-dos", async () => {
    await personalNote("Gift ideas", "Wooden spoon");
    await todo("Trashed", "2026-12-20");
    await todo("Archived", "2026-12-20");
    await todo("Kept", "2026-12-20");
    await db.admin.query("UPDATE notes.note SET deleted_at = now() WHERE title = 'Trashed'");
    await db.admin.query("UPDATE notes.note SET archived = true WHERE title = 'Archived'");

    const { titles, page } = await titlesOf();

    expect(titles).toEqual(["Kept"]);
    expect(page.total).toBe(1);
  });

  it("combines the to-do filter with a tag and with a search", async () => {
    await todo("Tax return", "2026-12-20", "#home");
    await todo("Shopping", null, "#home");
    await todo("Holiday", null, "#travel");

    const tagged = await titlesOf({ tag: ["home"] });
    const searched = await titlesOf({ q: "tax" });

    expect(tagged.titles).toEqual(["Tax return", "Shopping"]);
    expect(searched.titles).toEqual(["Tax return"]);
  });
});
