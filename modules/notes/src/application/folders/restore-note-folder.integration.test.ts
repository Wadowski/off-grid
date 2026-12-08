// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNoteFolder } from "./create-note-folder.js";
import { restoreNoteFolder } from "./restore-note-folder.js";
import { trashNoteFolder } from "./trash-note-folder.js";

describe("restoreNoteFolder", { timeout: 60_000 }, () => {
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

  const folderId = async (name: string): Promise<string> => {
    const outcome = await createNoteFolder(db.db, actor, personal, {
      scope: "personal",
      parentId: null,
      name,
    });
    if (outcome.outcome !== "found") {
      throw new Error(`unexpected outcome ${outcome.outcome}`);
    }
    return outcome.value.id;
  };

  it("clears deletedAt, bumps the version and publishes an updated event", async () => {
    const id = await folderId("Recipes");
    await trashNoteFolder(db.db, actor, id);
    await truncateOutbox(db.admin);

    const outcome = await restoreNoteFolder(db.db, actor, id);

    expect(outcome).toMatchObject({ outcome: "found", value: { deletedAt: null, version: 3 } });
    const events = await db.admin.query<{ type: string }>("SELECT type FROM outbox.event");
    expect(events.rows).toEqual([{ type: "note-folder-updated-v1" }]);
  });

  it("answers not-trashed for a live folder", async () => {
    const id = await folderId("Recipes");

    const outcome = await restoreNoteFolder(db.db, actor, id);

    expect(outcome).toEqual({ outcome: "not-trashed" });
  });

  it("answers name-taken when a live sibling took the name while the folder was in the trash", async () => {
    const id = await folderId("Recipes");
    await trashNoteFolder(db.db, actor, id);
    await folderId("Recipes");

    const outcome = await restoreNoteFolder(db.db, actor, id);

    expect(outcome).toEqual({ outcome: "name-taken" });
  });

  it("answers not-found for a folder of another owner", async () => {
    const id = await folderId("Recipes");
    await trashNoteFolder(db.db, actor, id);

    const outcome = await restoreNoteFolder(db.db, { userId: randomUUID(), familyId: null }, id);

    expect(outcome).toEqual({ outcome: "not-found" });
  });
});
