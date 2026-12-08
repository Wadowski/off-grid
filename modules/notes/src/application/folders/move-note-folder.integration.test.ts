// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "../notes/create-note.js";
import { createNoteFolder } from "./create-note-folder.js";
import { moveNoteFolder } from "./move-note-folder.js";
import { trashNoteFolder } from "./trash-note-folder.js";

describe("moveNoteFolder", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const userId = randomUUID();
  const benId = randomUUID();
  const familyId = randomUUID();
  const actor = { userId, familyId: null };
  const personal = { ownerUserId: userId, ownerFamilyId: null };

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

  const folderId = async (name: string, parentId: string | null = null): Promise<string> => {
    const outcome = await createNoteFolder(db.db, actor, personal, {
      scope: "personal",
      parentId,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value.id;
  };

  it("moves a folder under another folder of the same owner", async () => {
    const recipes = await folderId("Recipes");
    const trips = await folderId("Trips");

    const outcome = await moveNoteFolder(db.db, actor, trips, { parentId: recipes });

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { crossOwnerNotice: false, folder: { id: trips, parentId: recipes } },
    });
  });

  it("refuses to move a folder under itself or one of its descendants", async () => {
    const recipes = await folderId("Recipes");
    const soups = await folderId("Soups", recipes);

    const onItself = await moveNoteFolder(db.db, actor, recipes, { parentId: recipes });
    const underDescendant = await moveNoteFolder(db.db, actor, recipes, { parentId: soups });

    expect(onItself).toEqual({ outcome: "invalid-move" });
    expect(underDescendant).toEqual({ outcome: "invalid-move" });
  });

  it("refuses a move that would nest a folder or its subtree deeper than five levels", async () => {
    const chain: string[] = [];
    let parentId: string | null = null;
    for (let level = 1; level <= 5; level += 1) {
      parentId = await folderId(`Level ${level}`, parentId);
      chain.push(parentId);
    }
    const shallow = await folderId("Shallow");
    const deepTree = await folderId("Deep tree");
    await folderId("Grandchild", await folderId("Child", deepTree));

    const pastTheLimit = await moveNoteFolder(db.db, actor, shallow, { parentId: chain[4] ?? null });
    const subtreeTooDeep = await moveNoteFolder(db.db, actor, deepTree, {
      parentId: chain[3] ?? null,
    });

    expect(pastTheLimit).toEqual({ outcome: "too-deep" });
    expect(subtreeTooDeep).toEqual({ outcome: "too-deep" });
  });

  it("refuses a move under a trashed parent", async () => {
    const recipes = await folderId("Recipes");
    const trips = await folderId("Trips");
    await trashNoteFolder(db.db, actor, recipes);

    const outcome = await moveNoteFolder(db.db, actor, trips, { parentId: recipes });

    expect(outcome).toEqual({ outcome: "invalid-move" });
  });

  it("answers not-found for a parent that belongs to another owner", async () => {
    const trips = await folderId("Trips");

    const outcome = await moveNoteFolder(db.db, actor, trips, { parentId: randomUUID() });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("refuses a move that clashes with a sibling name", async () => {
    const recipes = await folderId("Recipes");
    await folderId("Ideas", recipes);
    const ideas = await folderId("Ideas");

    const outcome = await moveNoteFolder(db.db, actor, ideas, { parentId: recipes });

    expect(outcome).toEqual({ outcome: "name-taken" });
  });

  it("moves a folder and its notes to the family, removes the source and publishes one event pair per entry", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);
    await seedFamilyMember(db.admin, familyId, benId, true);
    const recipes = await folderId("Recipes");
    await folderId("Soups", recipes);
    const created = await createNote(db.db, actor, personal, {
      scope: "personal",
      folderId: recipes,
      title: "Pancakes",
      content: "Flour #breakfast",
      color: null,
    });
    if (created.outcome !== "found") {
      throw new Error("note not created");
    }
    await truncateOutbox(db.admin);

    const outcome = await moveNoteFolder(
      db.db,
      { userId, familyId },
      recipes,
      { scope: "family", parentId: null },
    );

    expect(outcome).toMatchObject({
      outcome: "found",
      value: {
        crossOwnerNotice: true,
        folder: { name: "Recipes", ownerFamilyId: familyId, noteCount: 1 },
      },
    });
    const remaining = await db.admin.query<{ count: string }>(
      "SELECT count(*) FROM notes.folder WHERE user_id = $1",
      [userId],
    );
    expect(remaining.rows).toEqual([{ count: "0" }]);
    const types = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    const counts = new Map<string, number>();
    for (const row of types.rows) {
      counts.set(row.type, (counts.get(row.type) ?? 0) + 1);
    }
    expect(Object.fromEntries(counts)).toEqual({
      "note-folder-created-v1": 2,
      "note-folder-removed-v1": 2,
      "note-created-v1": 1,
      "note-removed-v1": 1,
    });
  });

  it("refuses a cross-owner move while the subtree holds a trashed note", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);
    const recipes = await folderId("Recipes");
    const created = await createNote(db.db, actor, personal, {
      scope: "personal",
      folderId: recipes,
      title: "Pancakes",
      content: "Flour",
      color: null,
    });
    if (created.outcome !== "found") {
      throw new Error("note not created");
    }
    await db.admin.query("UPDATE notes.note SET deleted_at = now() WHERE note_id = $1", [
      created.value.id,
    ]);

    const outcome = await moveNoteFolder(db.db, { userId, familyId }, recipes, {
      scope: "family",
      parentId: null,
    });

    expect(outcome).toEqual({ outcome: "invalid-move" });
  });
});
