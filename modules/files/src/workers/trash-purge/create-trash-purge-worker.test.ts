// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { FileStorage } from "@offgrid/file-storage";
import type { Logger } from "@offgrid/observability";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTrashPurgeWorker } from "./create-trash-purge-worker.js";
import { runTrashPurge } from "./run-trash-purge.js";

vi.mock("./run-trash-purge.js", () => ({ runTrashPurge: vi.fn() }));

const NOW = new Date("2026-12-01T00:00:00Z");

const options = {
  db: {} as ModuleDatabase,
  storage: {} as FileStorage,
  logger: {} as Logger,
  now: () => NOW,
  retentionDays: 30,
  intervalMs: 1000,
  firstRunDelayMs: 100,
};

describe("createTrashPurgeWorker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(runTrashPurge).mockReset();
    vi.mocked(runTrashPurge).mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("is named files-trash-purge and passes its options to the purge run", async () => {
    const worker = createTrashPurgeWorker(options);
    expect(worker.name).toBe("files-trash-purge");

    await worker.start();
    await vi.advanceTimersByTimeAsync(100);

    expect(runTrashPurge).toHaveBeenCalledTimes(1);
    expect(runTrashPurge).toHaveBeenCalledWith(
      options.db,
      options.storage,
      NOW,
      30,
      options.logger,
    );
    await worker.stop();
  });
});
