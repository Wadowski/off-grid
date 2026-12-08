// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import type { NoteListQuery, NotesActor, NoteOwner } from "../../types.js";
import { createNote } from "./create-note.js";
import { listNotes } from "./list-notes.js";
import { trashNote } from "./trash-note.js";

describe("listNotes with a search text", { timeout: 120_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };
  const annaInFamily: NotesActor = { userId: annaId, familyId };
  const ben: NotesActor = { userId: benId, familyId };
  const cara: NotesActor = { userId: caraId, familyId: otherFamilyId };
  const personalOwner: NoteOwner = { ownerUserId: annaId, ownerFamilyId: null };
  const familyOwner: NoteOwner = { ownerUserId: null, ownerFamilyId: familyId };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await seedFamilyMember(db.admin, familyId, annaId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    await seedFamilyMember(db.admin, otherFamilyId, caraId, true);
  });

  const query = (overrides: Partial<NoteListQuery> = {}): NoteListQuery => ({
    limit: 50,
    sort: "updated",
    direction: "desc",
    archived: false,
    ...overrides,
  });

  const seedPersonal = async (title: string, content = "", overrides = {}): Promise<string> => {
    const outcome = await createNote(db.db, anna, personalOwner, {
      scope: "personal",
      folderId: null,
      title,
      content,
      color: null,
      ...overrides,
    });
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const seedFamily = async (title: string, content = ""): Promise<string> => {
    const outcome = await createNote(db.db, annaInFamily, familyOwner, {
      scope: "family",
      folderId: null,
      title,
      content,
      color: null,
    });
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const searchOutcome = (actor: NotesActor, overrides: Partial<NoteListQuery>) =>
    listNotes(db.db, actor, query(overrides));

  const titlesOf = async (actor: NotesActor, overrides: Partial<NoteListQuery> = {}) => {
    const outcome = await searchOutcome(actor, overrides);
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected ${outcome.outcome}`);
    }
    return outcome.value.items.map((item) => item.title);
  };

  it("finds a note by a word in its title or its content", async () => {
    await seedPersonal("Gift ideas", "Wooden spoon");
    await seedPersonal("Pancakes", "Flour and eggs");

    expect(await titlesOf(anna, { q: "gift" })).toEqual(["Gift ideas"]);
    expect(await titlesOf(anna, { q: "eggs" })).toEqual(["Pancakes"]);
  });

  it("matches every word given and ignores letter case", async () => {
    await seedPersonal("Gift ideas", "Wooden spoon");
    await seedPersonal("Spoon only", "Plastic");

    expect(await titlesOf(anna, { q: "WOODEN Gift" })).toEqual(["Gift ideas"]);
    expect(await titlesOf(anna, { q: "wooden plastic" })).toEqual([]);
  });

  it("matches the start of a word", async () => {
    await seedPersonal("Gift ideas");

    expect(await titlesOf(anna, { q: "gif" })).toEqual(["Gift ideas"]);
  });

  it("finds a note written in Polish with diacritics", async () => {
    await seedPersonal("Zakupy", "Zażółć gęślą jaźń");

    expect(await titlesOf(anna, { q: "gęślą" })).toEqual(["Zakupy"]);
    expect(await titlesOf(anna, { q: "zażółć" })).toEqual(["Zakupy"]);
  });

  it("returns an empty page for a text with no letter or digit", async () => {
    await seedPersonal("Gift ideas");

    expect(await searchOutcome(anna, { q: ":*&|!()" })).toEqual({
      outcome: "found",
      value: { items: [], nextCursor: null, total: 0 },
    });
  });

  it("does not fail on tsquery operator characters", async () => {
    await seedPersonal("Gift ideas", "Wooden spoon");

    expect(await titlesOf(anna, { q: "spoon' | !(gift)\\" })).toEqual(["Gift ideas"]);
  });

  it("combines the search with the folder and tag filters", async () => {
    const folderId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'Recipes')",
      [folderId, annaId],
    );
    await seedPersonal("Soup", "Carrot soup #food", { folderId });
    await seedPersonal("Cake", "Carrot cake #food");
    await seedPersonal("Juice", "Carrot juice");

    expect(await titlesOf(anna, { q: "carrot", folderId })).toEqual(["Soup"]);
    expect(await titlesOf(anna, { q: "carrot", tag: ["food"] })).toEqual(["Cake", "Soup"]);
  });

  it("combines the search with pinned and archived filters", async () => {
    const pinnedId = await seedPersonal("Pinned carrot");
    await seedPersonal("Archived carrot");
    await db.admin.query("UPDATE notes.note SET pinned = true WHERE note_id = $1", [pinnedId]);
    await db.admin.query("UPDATE notes.note SET archived = true WHERE title = 'Archived carrot'");

    expect(await titlesOf(anna, { q: "carrot", pinned: true })).toEqual(["Pinned carrot"]);
    expect(await titlesOf(anna, { q: "carrot", archived: true })).toEqual(["Archived carrot"]);
  });

  it("finds only the notes the caller can see", async () => {
    await seedPersonal("Anna private", "Pasta");
    await seedFamily("Weekly menu", "Pasta");

    expect(await titlesOf(ben, { q: "pasta" })).toEqual(["Weekly menu"]);
    expect(await titlesOf(anna, { q: "pasta", scope: "personal" })).toEqual(["Anna private"]);
    expect(await titlesOf(cara, { q: "pasta" })).toEqual([]);
  });

  it("does not find a trashed note, and finds it again once restored", async () => {
    const noteId = await seedPersonal("Gift ideas", "Wooden spoon");
    await trashNote(db.db, anna, noteId);

    expect(await titlesOf(anna, { q: "spoon" })).toEqual([]);

    await db.admin.query("UPDATE notes.note SET deleted_at = NULL WHERE note_id = $1", [noteId]);

    expect(await titlesOf(anna, { q: "spoon" })).toEqual(["Gift ideas"]);
  });

  it("ranks a note that matches in its title and text before a note with one match", async () => {
    await seedPersonal("Spoon", "Spoon spoon spoon");
    await seedPersonal("Ladle", "Spoon");

    expect(await titlesOf(anna, { q: "spoon" })).toEqual(["Spoon", "Ladle"]);
  });

  it("pages through matches with an offset cursor and reports the total", async () => {
    await seedPersonal("Spoon one");
    await seedPersonal("Spoon two");
    await seedPersonal("Spoon three");

    const first = await searchOutcome(anna, { q: "spoon", limit: 2 });
    if (first.outcome !== "found") {
      throw new Error("first page not found");
    }
    expect(first.value.items).toHaveLength(2);
    expect(first.value.total).toBe(3);
    expect(first.value.nextCursor).not.toBeNull();

    const second = await searchOutcome(anna, {
      q: "spoon",
      limit: 2,
      cursor: first.value.nextCursor ?? undefined,
    });
    if (second.outcome !== "found") {
      throw new Error("second page not found");
    }
    expect(second.value.items).toHaveLength(1);
    expect(second.value.nextCursor).toBeNull();
  });

  it("refuses a list cursor sent with a search text", async () => {
    await seedPersonal("Spoon one");
    await seedPersonal("Spoon two");
    const listed = await listNotes(db.db, anna, query({ limit: 1 }));
    if (listed.outcome !== "found" || listed.value.nextCursor === null) {
      throw new Error("expected a list cursor");
    }

    expect(await searchOutcome(anna, { q: "spoon", cursor: listed.value.nextCursor })).toEqual({
      outcome: "invalid-cursor",
    });
  });

  it("refuses a search cursor sent with a different search text", async () => {
    await seedPersonal("Spoon one");
    await seedPersonal("Spoon two");
    const first = await searchOutcome(anna, { q: "spoon", limit: 1 });
    if (first.outcome !== "found" || first.value.nextCursor === null) {
      throw new Error("expected a search cursor");
    }

    expect(await searchOutcome(anna, { q: "ladle", cursor: first.value.nextCursor })).toEqual({
      outcome: "invalid-cursor",
    });
  });
});
