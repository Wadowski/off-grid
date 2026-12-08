// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { DAY_MS } from "@offgrid/background-worker";
import type { Logger } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createNote } from "./create-note.js";
import { purgeExpiredTrashedNotes } from "./purge-expired-trashed-notes.js";
import { trashNote } from "./trash-note.js";

describe("purgeExpiredTrashedNotes", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const familyId = randomUUID();
  const emptyFamilyId = randomUUID();
  const anna = { userId: annaId, familyId: null };
  const cutoff = new Date(Date.now() - 30 * DAY_MS);
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() } as unknown as Logger;

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, benId, true);
    await seedFamilyMember(db.admin, emptyFamilyId, annaId, true);
  });

  const createdNote = async (
    actor: { userId: string; familyId: string | null },
    owner: { ownerUserId: string | null; ownerFamilyId: string | null },
    scope: "personal" | "family",
  ): Promise<string> => {
    const outcome = await createNote(db.db, actor, owner, {
      scope,
      folderId: null,
      title: "Shopping",
      content: "",
      color: null,
    });
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    return outcome.value.id;
  };

  const trashLongAgo = async (
    noteId: string,
    actor: { userId: string; familyId: string | null },
  ) => {
    await trashNote(db.db, actor, noteId);
    await db.admin.query(
      "UPDATE notes.note SET deleted_at = now() - interval '40 days' WHERE note_id = $1",
      [noteId],
    );
  };

  const exists = async (noteId: string): Promise<boolean> => {
    const { rows } = await db.admin.query("SELECT 1 FROM notes.note WHERE note_id = $1", [noteId]);
    return rows.length === 1;
  };

  it("purges expired personal and family notes, keeps live and recently trashed ones, and counts a family with no member", async () => {
    const expiredPersonal = await createdNote(
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      "personal",
    );
    const expiredFamily = await createdNote(
      { userId: benId, familyId },
      { ownerUserId: null, ownerFamilyId: familyId },
      "family",
    );
    const live = await createdNote(anna, { ownerUserId: annaId, ownerFamilyId: null }, "personal");
    const recent = await createdNote(
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      "personal",
    );
    const orphaned = await createdNote(
      { userId: annaId, familyId: emptyFamilyId },
      { ownerUserId: null, ownerFamilyId: emptyFamilyId },
      "family",
    );
    await trashLongAgo(expiredPersonal, anna);
    await trashLongAgo(expiredFamily, { userId: benId, familyId });
    await trashLongAgo(orphaned, { userId: annaId, familyId: emptyFamilyId });
    await db.admin.query(
      "UPDATE notes.family_membership SET is_member = false WHERE family_id = $1",
      [emptyFamilyId],
    );
    await trashNote(db.db, anna, recent);

    const counts = await purgeExpiredTrashedNotes(db.db, cutoff, logger);

    expect(counts).toEqual({ purgedCount: 2, skippedCount: 1, failedCount: 0 });
    expect(await exists(expiredPersonal)).toBe(false);
    expect(await exists(expiredFamily)).toBe(false);
    expect(await exists(orphaned)).toBe(true);
    expect(await exists(recent)).toBe(true);
    expect(await exists(live)).toBe(true);
  });

  it("publishes note-removed-v1 for each purged note", async () => {
    const noteId = await createdNote(
      anna,
      { ownerUserId: annaId, ownerFamilyId: null },
      "personal",
    );
    await trashLongAgo(noteId, anna);

    await purgeExpiredTrashedNotes(db.db, cutoff, logger);

    const { rows } = await db.admin.query(
      "SELECT 1 FROM outbox.event WHERE type = 'note-removed-v1'",
    );
    expect(rows).toHaveLength(1);
  });
});
