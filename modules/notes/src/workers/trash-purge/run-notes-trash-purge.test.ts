// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DAY_MS } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { purgeExpiredTrashedNotes } from "../../application/notes/purge-expired-trashed-notes.js";
import { runNotesTrashPurge } from "./run-notes-trash-purge.js";

vi.mock("../../application/notes/purge-expired-trashed-notes.js", () => ({
  purgeExpiredTrashedNotes: vi.fn(),
}));

const NOW = new Date("2026-12-08T00:00:00.000Z");
const db = {} as ModuleDatabase;

const loggerMock = () => ({
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
});

describe("runNotesTrashPurge", () => {
  let logger: ReturnType<typeof loggerMock>;

  beforeEach(() => {
    vi.mocked(purgeExpiredTrashedNotes).mockReset();
    logger = loggerMock();
  });

  it("purges notes trashed before now minus the retention days", async () => {
    vi.mocked(purgeExpiredTrashedNotes).mockResolvedValue({
      purgedCount: 0,
      skippedCount: 0,
      failedCount: 0,
    });

    await runNotesTrashPurge(db, NOW, 30, logger as unknown as Logger);

    expect(purgeExpiredTrashedNotes).toHaveBeenCalledWith(
      db,
      new Date(NOW.getTime() - 30 * DAY_MS),
      logger,
    );
  });

  it("logs one info line when every expired note is purged", async () => {
    vi.mocked(purgeExpiredTrashedNotes).mockResolvedValue({
      purgedCount: 2,
      skippedCount: 0,
      failedCount: 0,
    });

    await runNotesTrashPurge(db, NOW, 30, logger as unknown as Logger);

    expect(logger.info).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith("notes trash purge finished", {
      purgedCount: 2,
      skippedCount: 0,
      failedCount: 0,
    });
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("logs one warn line, and no info line, when some notes were skipped or failed", async () => {
    vi.mocked(purgeExpiredTrashedNotes).mockResolvedValue({
      purgedCount: 1,
      skippedCount: 1,
      failedCount: 1,
    });

    await runNotesTrashPurge(db, NOW, 30, logger as unknown as Logger);

    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith("notes trash purge skipped or failed some notes", {
      purgedCount: 1,
      skippedCount: 1,
      failedCount: 1,
    });
    expect(logger.info).not.toHaveBeenCalled();
  });

  it("logs the error name only when the purge as a whole throws", async () => {
    vi.mocked(purgeExpiredTrashedNotes).mockRejectedValue(new TypeError("connection lost"));

    await runNotesTrashPurge(db, NOW, 30, logger as unknown as Logger);

    expect(logger.error).toHaveBeenCalledWith("notes trash purge failed", {
      error: "TypeError",
    });
    expect(logger.info).not.toHaveBeenCalled();
    expect(logger.warn).not.toHaveBeenCalled();
  });
});
