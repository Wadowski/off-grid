// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NotesTrashPurgeWorkerOptions } from "../../types.js";
import { createNotesTrashPurgeWorker } from "./create-notes-trash-purge-worker.js";
import { runNotesTrashPurge } from "./run-notes-trash-purge.js";

vi.mock("./run-notes-trash-purge.js", () => ({
  runNotesTrashPurge: vi.fn(() => Promise.resolve()),
}));

const workerOptions = (): NotesTrashPurgeWorkerOptions => ({
  db: {} as NotesTrashPurgeWorkerOptions["db"],
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  } as unknown as NotesTrashPurgeWorkerOptions["logger"],
  now: () => new Date("2026-12-08T00:00:00.000Z"),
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

  it("names the worker and runs the first purge after the first-run delay", async () => {
    const worker = createNotesTrashPurgeWorker(workerOptions());

    await worker.start();
    expect(worker.name).toBe("notes-trash-purge");
    expect(runNotesTrashPurge).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(100);

    expect(runNotesTrashPurge).toHaveBeenCalledTimes(1);
    await worker.stop();
  });

  it("runs again on each interval and stops when stopped", async () => {
    const worker = createNotesTrashPurgeWorker(workerOptions());
    await worker.start();

    await vi.advanceTimersByTimeAsync(100 + 1000);
    await worker.stop();
    await vi.advanceTimersByTimeAsync(5000);

    expect(runNotesTrashPurge).toHaveBeenCalledTimes(2);
  });

  it("does not start a second timer when started twice", async () => {
    const worker = createNotesTrashPurgeWorker(workerOptions());
    await worker.start();
    await worker.start();

    await vi.advanceTimersByTimeAsync(100);

    expect(runNotesTrashPurge).toHaveBeenCalledTimes(1);
    await worker.stop();
  });
});
