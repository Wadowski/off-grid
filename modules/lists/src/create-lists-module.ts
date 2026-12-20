// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { registerFamilyMemberRoleSubscribers } from "./events/family-member-role/register-family-member-role-subscribers.js";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerUserDirectorySubscribers } from "./events/user-directory/register-user-directory-subscribers.js";
import { registerListsRoutes } from "./http/register-lists-routes.js";
import { createListsTrashPurgeWorker } from "./workers/trash-purge/create-lists-trash-purge-worker.js";
import type {
  ListsBaseRouteContext,
  ListsModuleOptions,
  ListsSubscriberContext,
  ListsWorkerContext,
} from "./types.js";

export const createListsModule = (options: ListsModuleOptions) => ({
  name: "lists",
  registerRoutes: (api: FastifyInstance, context: ListsBaseRouteContext) =>
    registerListsRoutes(api, { ...context, calendarPorts: options.calendarPorts }),
  registerSubscribers: (context: ListsSubscriberContext) => {
    registerFamilyMembershipSubscribers(context);
    registerFamilyMemberRoleSubscribers(context);
    registerUserDirectorySubscribers(context);
  },
  workers: (context: ListsWorkerContext) => [
    createListsTrashPurgeWorker(context, options.trashRetentionDays),
  ],
});
