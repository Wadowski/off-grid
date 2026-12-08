// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NotesTrashPurgeWorkerOptions } from "../../types.js";
import { createNotesTrashPurgeWorker } from "./create-notes-trash-purge-worker.js";
import { runNotesTrashPurge } from "./run-notes-trash-purge.js";

vi.mock("./run-notes-trash-purge.js", () => ({
  runNotesTrashPurge: vi.fn(() => Promise.resolve()),
}));

const NOW = new Date("2026-12-08T00:00:00.000Z");

const workerOptions = (): NotesTrashPurgeWorkerOptions => ({
  db: {} as NotesTrashPurgeWorkerOptions["db"],
  logger: {} as NotesTrashPurgeWorkerOptions["logger"],
  now: () => NOW,
  retentionDays: 30,
  intervalMs: 1000,
  firstRunDelayMs: 100,
});

describe("createNotesTrashPurgeWorker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(runNotesTrashPurge).mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("is named notes-trash-purge and passes its options to the purge run", async () => {
    const options = workerOptions();
    const worker = createNotesTrashPurgeWorker(options);
    expect(worker.name).toBe("notes-trash-purge");

    await worker.start();
    await vi.advanceTimersByTimeAsync(100);

    expect(runNotesTrashPurge).toHaveBeenCalledTimes(1);
    expect(runNotesTrashPurge).toHaveBeenCalledWith(options.db, NOW, 30, options.logger);
    await worker.stop();
  });
});
