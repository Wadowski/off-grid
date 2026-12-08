// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNoteFolder } from "./create-note-folder.js";
import { renameNoteFolder } from "./rename-note-folder.js";

describe("renameNoteFolder", { timeout: 60_000 }, () => {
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

  it("renames a folder, bumps its version and publishes no event", async () => {
    const id = await folderId("Recipes");
    await truncateOutbox(db.admin);

    const outcome = await renameNoteFolder(db.db, actor, id, "Dinners");

    expect(outcome).toMatchObject({ outcome: "found", value: { name: "Dinners", version: 2 } });
    const events = await db.admin.query("SELECT type FROM outbox.event");
    expect(events.rows).toEqual([]);
  });

  it("refuses a name that a sibling already has, ignoring case", async () => {
    await folderId("Recipes");
    const trips = await folderId("Trips");

    const outcome = await renameNoteFolder(db.db, actor, trips, "RECIPES");

    expect(outcome).toEqual({ outcome: "name-taken" });
  });

  it("keeps its own name when it is renamed to the same name", async () => {
    const id = await folderId("Recipes");

    const outcome = await renameNoteFolder(db.db, actor, id, "Recipes");

    expect(outcome.outcome).toBe("found");
  });

  it("answers not-found for a folder of another owner", async () => {
    const id = await folderId("Recipes");

    const outcome = await renameNoteFolder(
      db.db,
      { userId: randomUUID(), familyId: null },
      id,
      "Dinners",
    );

    expect(outcome).toEqual({ outcome: "not-found" });
  });

  it("answers not-found for a trashed folder", async () => {
    const id = await folderId("Recipes");
    await db.admin.query("UPDATE notes.folder SET deleted_at = now() WHERE folder_id = $1", [id]);

    const outcome = await renameNoteFolder(db.db, actor, id, "Dinners");

    expect(outcome).toEqual({ outcome: "not-found" });
  });
});
