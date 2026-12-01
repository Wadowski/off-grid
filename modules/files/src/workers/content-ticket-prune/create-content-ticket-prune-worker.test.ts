// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createContentTicketPruneWorker } from "./create-content-ticket-prune-worker.js";
import { runContentTicketPrune } from "./run-content-ticket-prune.js";

vi.mock("./run-content-ticket-prune.js", () => ({ runContentTicketPrune: vi.fn() }));

const options = {
  db: {} as ModuleDatabase,
  logger: {} as Logger,
  now: () => new Date("2026-12-01T00:00:00Z"),
  intervalMs: 1000,
  firstRunDelayMs: 100,
};

describe("createContentTicketPruneWorker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(runContentTicketPrune).mockReset();
    vi.mocked(runContentTicketPrune).mockResolvedValue(undefined);
  });

  afterEach(async () => {
    vi.useRealTimers();
  });

  it("prunes after the first delay and then on every interval", async () => {
    const worker = createContentTicketPruneWorker(options);

    await worker.start();
    await vi.advanceTimersByTimeAsync(100);
    expect(runContentTicketPrune).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1000);
    expect(runContentTicketPrune).toHaveBeenCalledTimes(2);
    await worker.stop();
  });

  it("does not start a second loop when started twice", async () => {
    const worker = createContentTicketPruneWorker(options);

    await worker.start();
    await worker.start();
    await vi.advanceTimersByTimeAsync(100);
    expect(runContentTicketPrune).toHaveBeenCalledTimes(1);
    await worker.stop();
  });

  it("stops the timers when stopped", async () => {
    const worker = createContentTicketPruneWorker(options);

    await worker.start();
    await worker.stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(runContentTicketPrune).not.toHaveBeenCalled();
  });
});
