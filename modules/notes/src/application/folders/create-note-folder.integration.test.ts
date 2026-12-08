// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNoteFolder } from "./create-note-folder.js";
import type { CreateNoteFolderInput, NoteFolderRecord } from "../../types.js";

describe("createNoteFolder", { timeout: 60_000 }, () => {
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
    await truncateOutbox(db.admin);
  });

  const create = (input: Partial<CreateNoteFolderInput> & { name: string }, owner = personal) =>
    createNoteFolder(db.db, actor, owner, { scope: "personal", parentId: null, ...input });

  const createChain = async (depth: number): Promise<NoteFolderRecord> => {
    let parentId: string | null = null;
    let last: NoteFolderRecord | null = null;
    for (let level = 1; level <= depth; level += 1) {
      const outcome = await create({ name: `Level ${level}`, parentId });
      if (outcome.outcome !== "found") {
        throw new Error(`unexpected outcome ${outcome.outcome}`);
      }
      parentId = outcome.value.id;
      last = outcome.value;
    }
    if (last === null) {
      throw new Error("no folder created");
    }
    return last;
  };

  it("creates a root personal folder at version 1 with no notes and an event", async () => {
    const outcome = await create({ name: "Recipes" });

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { name: "Recipes", parentId: null, noteCount: 0, version: 1, ownerUserId: userId },
    });
    const events = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    expect(events.rows).toEqual([{ type: "note-folder-created-v1" }]);
  });

  it("creates a folder under a live parent of the same owner", async () => {
    const parent = await create({ name: "Recipes" });
    if (parent.outcome !== "found") {
      throw new Error("parent not created");
    }

    const child = await create({ name: "Soups", parentId: parent.value.id });

    expect(child).toMatchObject({ outcome: "found", value: { parentId: parent.value.id } });
  });

  it("answers not-found for a parent that belongs to another owner", async () => {
    const foreign = await createNoteFolder(
      db.db,
      { userId: otherUserId, familyId: null },
      { ownerUserId: otherUserId, ownerFamilyId: null },
      { scope: "personal", parentId: null, name: "Private" },
    );
    if (foreign.outcome !== "found") {
      throw new Error("foreign folder not created");
    }

    const outcome = await create({ name: "Soups", parentId: foreign.value.id });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers not-found for a parent that is in the trash", async () => {
    const parent = await create({ name: "Recipes" });
    if (parent.outcome !== "found") {
      throw new Error("parent not created");
    }
    await db.admin.query("UPDATE notes.folder SET deleted_at = now() WHERE folder_id = $1", [
      parent.value.id,
    ]);

    const outcome = await create({ name: "Soups", parentId: parent.value.id });

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("allows five levels of nesting and refuses a sixth", async () => {
    const fifth = await createChain(5);

    const outcome = await create({ name: "Too deep", parentId: fifth.id });

    expect(outcome).toEqual({ outcome: "too-deep" });
  });

  it("refuses a sibling name that differs only in case", async () => {
    await create({ name: "Recipes" });

    const outcome = await create({ name: "recipes" });

    expect(outcome).toEqual({ outcome: "name-taken" });
  });

  it("allows the same name under different parents", async () => {
    const recipes = await create({ name: "Recipes" });
    const trips = await create({ name: "Trips" });
    if (recipes.outcome !== "found" || trips.outcome !== "found") {
      throw new Error("parents not created");
    }

    const underRecipes = await create({ name: "Ideas", parentId: recipes.value.id });
    const underTrips = await create({ name: "Ideas", parentId: trips.value.id });

    expect(underRecipes.outcome).toBe("found");
    expect(underTrips.outcome).toBe("found");
  });

  it("creates a family folder for an active family member", async () => {
    await seedFamilyMember(db.admin, familyId, userId, true);

    const outcome = await createNoteFolder(
      db.db,
      { userId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      { scope: "family", parentId: null, name: "Trips" },
    );

    expect(outcome).toMatchObject({
      outcome: "found",
      value: { ownerFamilyId: familyId, ownerUserId: null },
    });
  });
});
