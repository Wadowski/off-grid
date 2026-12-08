// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { createNoteFolder } from "./create-note-folder.js";
import { listNoteFolders } from "./list-note-folders.js";
import { trashNoteFolder } from "./trash-note-folder.js";

describe("listNoteFolders", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const userId = randomUUID();
  const otherUserId = randomUUID();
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

  it("lists only the caller's personal folders of the scope with their direct note counts", async () => {
    const recipes = await folderId("Recipes");
    await folderId("Soups", recipes);
    await db.admin.query(
      "INSERT INTO notes.note (note_id, folder_id, user_id) VALUES ($1, $2, $3), ($4, $2, $3)",
      [randomUUID(), recipes, userId, randomUUID()],
    );
    await db.admin.query("INSERT INTO notes.folder (folder_id, user_id, name) VALUES ($1, $2, 'Theirs')", [
      randomUUID(),
      otherUserId,
    ]);

    const outcome = await listNoteFolders(db.db, actor, { scope: "personal", trashed: false });

    expect(outcome.outcome).toBe("found");
    if (outcome.outcome !== "found") {
      return;
    }
    const byName = new Map(outcome.value.map((folder) => [folder.name, folder]));
    expect(outcome.value.map((folder) => folder.name).sort()).toEqual(["Recipes", "Soups"]);
    expect(byName.get("Recipes")?.noteCount).toBe(2);
    expect(byName.get("Soups")?.noteCount).toBe(0);
  });

  it("hides a folder under a trashed ancestor from the live list", async () => {
    const recipes = await folderId("Recipes");
    await folderId("Soups", recipes);
    await trashNoteFolder(db.db, actor, recipes);

    const outcome = await listNoteFolders(db.db, actor, { scope: "personal", trashed: false });

    expect(outcome).toEqual({ outcome: "found", value: [] });
  });

  it("lists trashed folders separately from live ones", async () => {
    const recipes = await folderId("Recipes");
    await folderId("Trips");
    await trashNoteFolder(db.db, actor, recipes);

    const trashed = await listNoteFolders(db.db, actor, { scope: "personal", trashed: true });

    expect(trashed.outcome === "found" ? trashed.value.map((folder) => folder.name) : []).toEqual([
      "Recipes",
    ]);
  });

  it("answers no-family for a family scope without an active family", async () => {
    const outcome = await listNoteFolders(db.db, actor, { scope: "family", trashed: false });

    expect(outcome).toEqual({ outcome: "no-family" });
  });

  it("lists family folders to every family member", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);
    await seedFamilyMember(db.admin, familyId, otherUserId, true);
    await createNoteFolder(
      db.db,
      { userId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", parentId: null, name: "Trips" },
    );

    const outcome = await listNoteFolders(
      db.db,
      { userId: otherUserId, familyId },
      { scope: "family", trashed: false },
    );

    expect(outcome.outcome === "found" ? outcome.value.map((folder) => folder.name) : []).toEqual([
      "Trips",
    ]);
  });
});
