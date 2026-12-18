// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerListsRoutes } from "./http/register-lists-routes.js";
import type { ListsRouteContext, ListsSubscriberContext } from "./types.js";

export const createListsModule = () => ({
  name: "lists",
  registerRoutes: (api: FastifyInstance, context: ListsRouteContext) =>
    registerListsRoutes(api, context),
  registerSubscribers: (context: ListsSubscriberContext) =>
    registerFamilyMembershipSubscribers(context),
});
