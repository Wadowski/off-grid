// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createPeriodicWorker } from "@offgrid/background-worker";
import type { ListsWorker, ListsWorkerContext } from "../../types.js";
import {
  LISTS_TRASH_PURGE_FIRST_RUN_DELAY_MS,
  LISTS_TRASH_PURGE_INTERVAL_MS,
} from "../../constants.js";
import { runListsTrashPurge } from "./run-lists-trash-purge.js";

export const createListsTrashPurgeWorker = (
  context: ListsWorkerContext,
  retentionDays: number,
): ListsWorker =>
  createPeriodicWorker({
    name: "lists-trash-purge",
    intervalMs: LISTS_TRASH_PURGE_INTERVAL_MS,
    firstRunDelayMs: LISTS_TRASH_PURGE_FIRST_RUN_DELAY_MS,
    run: () => runListsTrashPurge(context.db, new Date(), retentionDays, context.logger),
  });
