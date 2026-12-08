// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NoteRow } from "../../types.js";
import { purgeExpiredTrashedNotes } from "./purge-expired-trashed-notes.js";
import { purgeNote } from "./purge-note.js";
import { readExpiredTrashedNotePage } from "./read-expired-trashed-note-page.js";
import { resolvePurgeActor } from "./resolve-purge-actor.js";

vi.mock("./purge-note.js", () => ({ purgeNote: vi.fn() }));
vi.mock("./read-expired-trashed-note-page.js", () => ({ readExpiredTrashedNotePage: vi.fn() }));
vi.mock("./resolve-purge-actor.js", () => ({ resolvePurgeActor: vi.fn() }));

const CUTOFF = new Date("2026-11-08T00:00:00.000Z");
const db = {} as ModuleDatabase;

const noteRow = (noteId: string): NoteRow =>
  ({
    noteId,
    userId: "user-1",
    familyId: null,
    deletedAt: new Date("2026-11-01T00:00:00.000Z"),
  }) as unknown as NoteRow;

describe("purgeExpiredTrashedNotes", () => {
  let logger: {
    info: ReturnType<typeof vi.fn>;
    warn: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    vi.mocked(purgeNote).mockReset();
    vi.mocked(readExpiredTrashedNotePage).mockReset();
    vi.mocked(resolvePurgeActor).mockReset();
    logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
    vi.mocked(resolvePurgeActor).mockResolvedValue({ userId: "user-1", familyId: null });
  });

  it("counts purged, skipped and failed notes and logs each failure once", async () => {
    vi.mocked(readExpiredTrashedNotePage).mockResolvedValue([
      noteRow("note-purged"),
      noteRow("note-skipped"),
      noteRow("note-failed"),
    ]);
    vi.mocked(purgeNote)
      .mockResolvedValueOnce({ outcome: "purged" })
      .mockResolvedValueOnce({ outcome: "not-found" })
      .mockRejectedValueOnce(new RangeError("boom"));

    const counts = await purgeExpiredTrashedNotes(db, CUTOFF, logger as unknown as Logger);

    expect(counts).toEqual({ purgedCount: 1, skippedCount: 1, failedCount: 1 });
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith("notes trash purge failed for one note", {
      error: "RangeError",
    });
  });

  it("passes the cutoff into each purge so the delete re-checks it", async () => {
    vi.mocked(readExpiredTrashedNotePage).mockResolvedValue([noteRow("note-1")]);
    vi.mocked(purgeNote).mockResolvedValue({ outcome: "purged" });

    await purgeExpiredTrashedNotes(db, CUTOFF, logger as unknown as Logger);

    expect(purgeNote).toHaveBeenCalledWith(
      db,
      { userId: "user-1", familyId: null },
      "note-1",
      CUTOFF,
    );
  });

  it("skips a note with no purge actor without calling purgeNote", async () => {
    vi.mocked(readExpiredTrashedNotePage).mockResolvedValue([noteRow("note-1")]);
    vi.mocked(resolvePurgeActor).mockResolvedValue(null);

    const counts = await purgeExpiredTrashedNotes(db, CUTOFF, logger as unknown as Logger);

    expect(counts).toEqual({ purgedCount: 0, skippedCount: 1, failedCount: 0 });
    expect(purgeNote).not.toHaveBeenCalled();
  });
});
