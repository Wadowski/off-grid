// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPeriodicWorker } from "./create-periodic-worker.js";

const FIRST_RUN_DELAY_MS = 100;
const INTERVAL_MS = 1000;

const workerWith = (run: () => Promise<void>) =>
  createPeriodicWorker({
    name: "test-worker",
    intervalMs: INTERVAL_MS,
    firstRunDelayMs: FIRST_RUN_DELAY_MS,
    run,
  });

describe("createPeriodicWorker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("uses the given name and runs the first pass after the first-run delay", async () => {
    const run = vi.fn(() => Promise.resolve());
    const worker = workerWith(run);

    await worker.start();
    expect(worker.name).toBe("test-worker");
    expect(run).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(FIRST_RUN_DELAY_MS);
    expect(run).toHaveBeenCalledTimes(1);
    await worker.stop();
  });

  it("runs again on each interval", async () => {
    const run = vi.fn(() => Promise.resolve());
    const worker = workerWith(run);
    await worker.start();

    await vi.advanceTimersByTimeAsync(FIRST_RUN_DELAY_MS + INTERVAL_MS);
    expect(run).toHaveBeenCalledTimes(2);
    await worker.stop();
  });

  it("starts no run after stop", async () => {
    const run = vi.fn(() => Promise.resolve());
    const worker = workerWith(run);
    await worker.start();
    await worker.stop();

    await vi.advanceTimersByTimeAsync(5000);
    expect(run).not.toHaveBeenCalled();
  });

  it("does not start a second timer when started twice", async () => {
    const run = vi.fn(() => Promise.resolve());
    const worker = workerWith(run);
    await worker.start();
    await worker.start();

    await vi.advanceTimersByTimeAsync(FIRST_RUN_DELAY_MS);
    expect(run).toHaveBeenCalledTimes(1);
    await worker.stop();
  });

  it("does not start a second run while one is still running", async () => {
    let release: () => void = () => undefined;
    const run = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const worker = workerWith(run);
    await worker.start();

    await vi.advanceTimersByTimeAsync(FIRST_RUN_DELAY_MS + INTERVAL_MS);
    expect(run).toHaveBeenCalledTimes(1);
    release();
    await worker.stop();
  });

  it("waits for a run that is in progress when stopped", async () => {
    let finished = false;
    let release: () => void = () => undefined;
    const run = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = () => {
            finished = true;
            resolve();
          };
        }),
    );
    const worker = workerWith(run);
    await worker.start();
    await vi.advanceTimersByTimeAsync(FIRST_RUN_DELAY_MS);

    const stopping = worker.stop();
    let stopped = false;
    void stopping.then(() => {
      stopped = true;
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(stopped).toBe(false);

    release();
    await stopping;
    expect(finished).toBe(true);
    expect(stopped).toBe(true);
  });
});
