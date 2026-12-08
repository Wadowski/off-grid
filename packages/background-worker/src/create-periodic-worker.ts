// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { BackgroundWorker, PeriodicWorkerOptions } from "./types.js";

export const createPeriodicWorker = (options: PeriodicWorkerOptions): BackgroundWorker => {
  let firstRunTimer: ReturnType<typeof setTimeout> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let running: Promise<void> | undefined;

  const runUnlessRunning = (): void => {
    if (running !== undefined) {
      return;
    }
    running = options.run().finally(() => {
      running = undefined;
    });
  };

  return {
    name: options.name,
    start: async () => {
      if (timer !== undefined) {
        return;
      }
      firstRunTimer = setTimeout(runUnlessRunning, options.firstRunDelayMs);
      timer = setInterval(runUnlessRunning, options.intervalMs);
    },
    stop: async () => {
      clearTimeout(firstRunTimer);
      clearInterval(timer);
      firstRunTimer = undefined;
      timer = undefined;
      await running;
    },
  };
};
