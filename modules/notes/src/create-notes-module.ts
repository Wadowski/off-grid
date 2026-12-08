// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import {
  NOTES_TRASH_PURGE_FIRST_RUN_DELAY_MS,
  NOTES_TRASH_PURGE_INTERVAL_MS,
} from "./constants.js";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerUserDirectorySubscribers } from "./events/user-directory/register-user-directory-subscribers.js";
import { registerNotesRoutes } from "./http/notes/register-notes-routes.js";
import { createNotesTrashPurgeWorker } from "./workers/trash-purge/create-notes-trash-purge-worker.js";
import type {
  NotesModuleOptions,
  NotesRouteContext,
  NotesSubscriberContext,
  NotesWorkerContext,
} from "./types.js";

export const createNotesModule = (options: NotesModuleOptions) => ({
  name: "notes",
  registerRoutes: (api: FastifyInstance, context: NotesRouteContext) =>
    registerNotesRoutes(api, context),
  registerSubscribers: (context: NotesSubscriberContext) => {
    registerFamilyMembershipSubscribers(context);
    registerUserDirectorySubscribers(context);
  },
  workers: (context: NotesWorkerContext) => [
    createNotesTrashPurgeWorker({
      db: context.db,
      logger: context.logger,
      now: () => new Date(),
      retentionDays: options.trashRetentionDays,
      intervalMs: NOTES_TRASH_PURGE_INTERVAL_MS,
      firstRunDelayMs: NOTES_TRASH_PURGE_FIRST_RUN_DELAY_MS,
    }),
  ],
});
