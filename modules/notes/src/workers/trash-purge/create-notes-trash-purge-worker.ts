// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createPeriodicWorker } from "@offgrid/background-worker";
import type { NotesTrashPurgeWorkerOptions, NotesWorker } from "../../types.js";
import { runNotesTrashPurge } from "./run-notes-trash-purge.js";

export const createNotesTrashPurgeWorker = (options: NotesTrashPurgeWorkerOptions): NotesWorker =>
  createPeriodicWorker({
    name: "notes-trash-purge",
    intervalMs: options.intervalMs,
    firstRunDelayMs: options.firstRunDelayMs,
    run: () => runNotesTrashPurge(options.db, options.now(), options.retentionDays, options.logger),
  });
