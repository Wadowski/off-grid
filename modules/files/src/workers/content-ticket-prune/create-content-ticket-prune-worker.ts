// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FilesWorker, ContentTicketPruneWorkerOptions } from "../../types.js";
import { runContentTicketPrune } from "./run-content-ticket-prune.js";

export const createContentTicketPruneWorker = (
  options: ContentTicketPruneWorkerOptions,
): FilesWorker => {
  let firstRunTimer: ReturnType<typeof setTimeout> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let running: Promise<void> | undefined;

  const pruneUnlessRunning = (): void => {
    if (running !== undefined) {
      return;
    }
    running = runContentTicketPrune(options.db, options.now(), options.logger).finally(() => {
      running = undefined;
    });
  };

  return {
    name: "files-content-ticket-prune",
    start: async () => {
      if (timer !== undefined) {
        return;
      }
      firstRunTimer = setTimeout(pruneUnlessRunning, options.firstRunDelayMs);
      timer = setInterval(pruneUnlessRunning, options.intervalMs);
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
