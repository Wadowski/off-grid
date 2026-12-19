// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerListsRoutes } from "./http/register-lists-routes.js";
import { createListsTrashPurgeWorker } from "./workers/trash-purge/create-lists-trash-purge-worker.js";
import type {
  ListsModuleOptions,
  ListsRouteContext,
  ListsSubscriberContext,
  ListsWorkerContext,
} from "./types.js";

export const createListsModule = (options: ListsModuleOptions) => ({
  name: "lists",
  registerRoutes: (api: FastifyInstance, context: ListsRouteContext) =>
    registerListsRoutes(api, context),
  registerSubscribers: (context: ListsSubscriberContext) =>
    registerFamilyMembershipSubscribers(context),
  workers: (context: ListsWorkerContext) => [
    createListsTrashPurgeWorker(context, options.trashRetentionDays),
  ],
});
