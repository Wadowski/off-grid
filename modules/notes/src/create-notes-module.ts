// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerUserDirectorySubscribers } from "./events/user-directory/register-user-directory-subscribers.js";
import { registerNotesRoutes } from "./http/notes/register-notes-routes.js";
import type { NotesRouteContext, NotesSubscriberContext } from "./types.js";

export const createNotesModule = () => ({
  name: "notes",
  registerRoutes: (api: FastifyInstance, context: NotesRouteContext) =>
    registerNotesRoutes(api, context),
  registerSubscribers: (context: NotesSubscriberContext) => {
    registerFamilyMembershipSubscribers(context);
    registerUserDirectorySubscribers(context);
  },
});
