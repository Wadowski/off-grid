// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNoteFolder } from "./create-note-folder.js";
import { trashNoteFolder } from "./trash-note-folder.js";

describe("trashNoteFolder", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const userId = randomUUID();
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

  it("sets deletedAt on that folder only and publishes an updated event", async () => {
    const recipes = await folderId("Recipes");
    const soups = await folderId("Soups", recipes);
    await truncateOutbox(db.admin);

    const outcome = await trashNoteFolder(db.db, actor, recipes);

    expect(outcome.outcome).toBe("found");
    const rows = await db.admin.query<{ folder_id: string; deleted_at: Date | null }>(
      "SELECT folder_id, deleted_at FROM notes.folder ORDER BY name",
    );
    const byId = new Map(rows.rows.map((row) => [row.folder_id, row.deleted_at]));
    expect(byId.get(recipes)).not.toBeNull();
    expect(byId.get(soups)).toBeNull();
    const events = await db.admin.query<{ type: string; payload: { folderId: string } }>(
      "SELECT type, payload FROM outbox.event",
    );
    expect(events.rows).toEqual([
      expect.objectContaining({
        type: "note-folder-updated-v1",
        payload: expect.objectContaining({ folderId: recipes }),
      }),
    ]);
  });

  it("answers not-found when the folder is already in the trash", async () => {
    const id = await folderId("Recipes");
    await trashNoteFolder(db.db, actor, id);

    const outcome = await trashNoteFolder(db.db, actor, id);

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers not-found for a folder of another owner", async () => {
    const id = await folderId("Recipes");

    const outcome = await trashNoteFolder(db.db, { userId: randomUUID(), familyId: null }, id);

    expect(outcome).toEqual({ outcome: "not-found" });
  });
});
