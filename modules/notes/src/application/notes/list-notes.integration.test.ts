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

describe("listNotes", { timeout: 120_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const caraId = randomUUID();
  const familyId = randomUUID();
  const anna: NotesActor = { userId: annaId, familyId: null };
  const annaInFamily: NotesActor = { userId: annaId, familyId };
  const ben: NotesActor = { userId: benId, familyId };
  const cara: NotesActor = { userId: caraId, familyId: null };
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
  });

  const query = (overrides: Partial<NoteListQuery> = {}): NoteListQuery => ({
    limit: 50,
    sort: "updated",
    direction: "desc",
    archived: false,
    ...overrides,
  });

  const seedPersonal = async (title: string, content = ""): Promise<string> => {
    const outcome = await createNote(db.db, anna, personalOwner, {
      scope: "personal",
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

  const seedFamily = async (title: string): Promise<string> => {
    const outcome = await createNote(db.db, annaInFamily, familyOwner, {
      scope: "family",
      folderId: null,
      title,
      content: "",
      color: null,
    });
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const setTimes = async (noteId: string, updatedAt: string, createdAt?: string) => {
    await db.admin.query(
      "UPDATE notes.note SET updated_at = $2, created_at = COALESCE($3::timestamptz, created_at) WHERE note_id = $1",
      [noteId, updatedAt, createdAt ?? null],
    );
  };

  const titlesOf = async (actor: NotesActor, overrides: Partial<NoteListQuery> = {}) => {
    const outcome = await listNotes(db.db, actor, query(overrides));
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected ${outcome.outcome}`);
    }
    return outcome.value.items.map((item) => item.title);
  };

  it("lists only the notes the caller can see", async () => {
    await seedPersonal("Anna private");
    await seedFamily("Weekly menu");

    expect(await titlesOf(ben)).toEqual(["Weekly menu"]);
    expect(await titlesOf(cara)).toEqual([]);
  });

  it("filters by scope personal and family", async () => {
    await seedPersonal("Anna private");
    await seedFamily("Weekly menu");

    expect(await titlesOf(annaInFamily, { scope: "personal" })).toEqual(["Anna private"]);
    expect(await titlesOf(annaInFamily, { scope: "family" })).toEqual(["Weekly menu"]);
  });

  it("refuses a family scope with no active family", async () => {
    expect(await listNotes(db.db, anna, query({ scope: "family" }))).toEqual({
      outcome: "no-family",
    });
  });

  it("filters by folder", async () => {
    const folderId = randomUUID();
    await db.admin.query(
      "INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'Recipes')",
      [folderId, annaId],
    );
    const outcome = await createNote(db.db, anna, personalOwner, {
      scope: "personal",
      folderId,
      title: "Pancakes",
      content: "",
      color: null,
    });
    await seedPersonal("Gift ideas");

    expect(await titlesOf(anna, { folderId })).toEqual(["Pancakes"]);
    expect(outcome.outcome).toBe("found");
  });

  it("returns only the notes that carry every tag given", async () => {
    await seedPersonal("Both", "#food #weekend");
    await seedPersonal("Food only", "#food");
    await seedPersonal("Weekend only", "#weekend");

    expect(await titlesOf(anna, { tag: ["food", "weekend"] })).toEqual(["Both"]);
    expect(await titlesOf(anna, { tag: ["food"] })).toEqual(["Food only", "Both"]);
  });

  it("filters by pinned and by archived, and leaves out trashed notes", async () => {
    const pinnedId = await seedPersonal("Pinned");
    const archivedId = await seedPersonal("Archived");
    const trashedId = await seedPersonal("Trashed");
    await seedPersonal("Plain");
    await db.admin.query("UPDATE notes.note SET pinned = true WHERE note_id = $1", [pinnedId]);
    await db.admin.query("UPDATE notes.note SET archived = true WHERE note_id = $1", [archivedId]);
    await db.admin.query("UPDATE notes.note SET deleted_at = now() WHERE note_id = $1", [
      trashedId,
    ]);

    expect(await titlesOf(anna, { pinned: true })).toEqual(["Pinned"]);
    expect(await titlesOf(anna)).toEqual(expect.arrayContaining(["Pinned", "Plain"]));
    expect(await titlesOf(anna)).not.toContain("Archived");
    expect(await titlesOf(anna, { archived: true })).toEqual(["Archived"]);
    expect(await titlesOf(anna)).not.toContain("Trashed");
  });

  it("puts pinned notes first, then sorts by the chosen field and direction", async () => {
    const oldest = await seedPersonal("Oldest");
    const middle = await seedPersonal("Middle");
    const newest = await seedPersonal("Newest");
    await setTimes(oldest, "2026-01-01T00:00:00.000Z", "2026-01-03T00:00:00.000Z");
    await setTimes(middle, "2026-01-02T00:00:00.000Z", "2026-01-02T00:00:00.000Z");
    await setTimes(newest, "2026-01-03T00:00:00.000Z", "2026-01-01T00:00:00.000Z");
    await db.admin.query("UPDATE notes.note SET pinned = true WHERE note_id = $1", [oldest]);

    expect(await titlesOf(anna)).toEqual(["Oldest", "Newest", "Middle"]);
    expect(await titlesOf(anna, { sort: "created", direction: "asc" })).toEqual([
      "Oldest",
      "Newest",
      "Middle",
    ]);
  });

  it("pages through notes with equal timestamps without gaps or repeats", async () => {
    const ids: string[] = [];
    for (const title of ["a", "b", "c", "d", "e", "f", "g"]) {
      ids.push(await seedPersonal(title));
    }
    for (const id of ids) {
      await setTimes(id, "2026-02-02T10:00:00.000Z");
    }
    await db.admin.query("UPDATE notes.note SET pinned = true WHERE note_id = ANY($1::uuid[])", [
      ids.slice(0, 2),
    ]);

    const seen: string[] = [];
    let cursor: string | undefined;
    let pages = 0;
    do {
      const outcome = await listNotes(db.db, anna, query({ limit: 3, cursor }));
      if (outcome.outcome !== "found") {
        throw new Error(`unexpected ${outcome.outcome}`);
      }
      expect(outcome.value.total).toBe(7);
      seen.push(...outcome.value.items.map((item) => item.id));
      cursor = outcome.value.nextCursor ?? undefined;
      pages += 1;
    } while (cursor !== undefined && pages < 10);

    expect(pages).toBe(3);
    expect(new Set(seen).size).toBe(7);
    expect(seen.sort()).toEqual([...ids].sort());
  });

  it("sorts by title and pages through equal titles without gaps or repeats", async () => {
    const ids: string[] = [];
    for (const title of ["Pear", "Apple", "Apple", "Mango", "Apple", "Banana", "Apple"]) {
      ids.push(await seedPersonal(title));
    }

    const seenTitles: string[] = [];
    const seenIds: string[] = [];
    let cursor: string | undefined;
    let pages = 0;
    do {
      const outcome = await listNotes(
        db.db,
        anna,
        query({ limit: 2, sort: "title", direction: "asc", cursor }),
      );
      if (outcome.outcome !== "found") {
        throw new Error(`unexpected ${outcome.outcome}`);
      }
      seenTitles.push(...outcome.value.items.map((item) => item.title));
      seenIds.push(...outcome.value.items.map((item) => item.id));
      cursor = outcome.value.nextCursor ?? undefined;
      pages += 1;
    } while (cursor !== undefined && pages < 10);

    expect(pages).toBe(4);
    expect(seenTitles).toEqual(["Apple", "Apple", "Apple", "Apple", "Banana", "Mango", "Pear"]);
    expect(new Set(seenIds).size).toBe(7);
    expect(seenIds.sort()).toEqual([...ids].sort());
  });

  it("pages mixed-case and accented titles in the same order as one full list", async () => {
    for (const title of ["école", "Eclair", "apple", "Apple", "Zèbre", "zebra", "Éclair"]) {
      await seedPersonal(title);
    }

    const fullOrder = await titlesOf(anna, { sort: "title", direction: "asc" });
    const pagedTitles: string[] = [];
    let cursor: string | undefined;
    let pages = 0;
    do {
      const outcome = await listNotes(
        db.db,
        anna,
        query({ limit: 2, sort: "title", direction: "asc", cursor }),
      );
      if (outcome.outcome !== "found") {
        throw new Error(`unexpected ${outcome.outcome}`);
      }
      pagedTitles.push(...outcome.value.items.map((item) => item.title));
      cursor = outcome.value.nextCursor ?? undefined;
      pages += 1;
    } while (cursor !== undefined && pages < 10);

    expect(fullOrder).toHaveLength(7);
    expect(pagedTitles).toEqual(fullOrder);
  });

  it("refuses a cursor that was made for another sort", async () => {
    await seedPersonal("One");
    await seedPersonal("Two");
    const first = await listNotes(db.db, anna, query({ limit: 1 }));
    if (first.outcome !== "found" || first.value.nextCursor === null) {
      throw new Error("expected a second page");
    }

    expect(
      await listNotes(
        db.db,
        anna,
        query({ limit: 1, sort: "created", cursor: first.value.nextCursor }),
      ),
    ).toEqual({
      outcome: "invalid-cursor",
    });
  });

  it("reports the total of all matches, not of the page", async () => {
    await seedPersonal("One");
    await seedPersonal("Two");
    await seedPersonal("Three");

    const outcome = await listNotes(db.db, anna, query({ limit: 2 }));

    expect(outcome).toMatchObject({ outcome: "found", value: { total: 3 } });
    if (outcome.outcome === "found") {
      expect(outcome.value.items).toHaveLength(2);
      expect(outcome.value.nextCursor).not.toBeNull();
    }
  });

  it("marks a note that has a share, and shows the sharee the share access", async () => {
    const noteId = await seedPersonal("Shared note", "Some   text\n\nwith spaces");
    await db.admin.query(
      "INSERT INTO notes.note_share (note_id, shared_with_user_id, access_type, shared_by_user_id, user_id) VALUES ($1, $2, 'edit', $3, $3)",
      [noteId, caraId, annaId],
    );

    const outcome = await listNotes(db.db, cara, query());

    expect(outcome).toMatchObject({
      outcome: "found",
      value: {
        items: [{ id: noteId, shared: true, access: "edit", excerpt: "Some text with spaces" }],
      },
    });
  });
});
