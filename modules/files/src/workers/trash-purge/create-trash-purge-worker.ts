// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createPeriodicWorker } from "@offgrid/background-worker";
import type { FilesWorker, TrashPurgeWorkerOptions } from "../../types.js";
import { runTrashPurge } from "./run-trash-purge.js";

export const createTrashPurgeWorker = (options: TrashPurgeWorkerOptions): FilesWorker =>
  createPeriodicWorker({
    name: "files-trash-purge",
    intervalMs: options.intervalMs,
    firstRunDelayMs: options.firstRunDelayMs,
    run: () =>
      runTrashPurge(
        options.db,
        options.storage,
        options.now(),
        options.retentionDays,
        options.logger,
      ),
  });
