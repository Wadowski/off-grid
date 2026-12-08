// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotesTrashPurgeWorkerOptions, NotesWorker } from "../../types.js";
import { runNotesTrashPurge } from "./run-notes-trash-purge.js";

export const createNotesTrashPurgeWorker = (options: NotesTrashPurgeWorkerOptions): NotesWorker => {
  let firstRunTimer: ReturnType<typeof setTimeout> | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let running: Promise<void> | undefined;

  const purgeUnlessRunning = (): void => {
    if (running !== undefined) {
      return;
    }
    running = runNotesTrashPurge(
      options.db,
      options.now(),
      options.retentionDays,
      options.logger,
    ).finally(() => {
      running = undefined;
    });
  };

  return {
    name: "notes-trash-purge",
    start: async () => {
      if (timer !== undefined) {
        return;
      }
      firstRunTimer = setTimeout(purgeUnlessRunning, options.firstRunDelayMs);
      timer = setInterval(purgeUnlessRunning, options.intervalMs);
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
