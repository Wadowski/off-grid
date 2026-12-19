// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { registerCalendarEventSubscribers } from "./events/calendar-events/register-calendar-event-subscribers.js";
import { registerEventGuestSubscribers } from "./events/event-guests/register-event-guest-subscribers.js";
import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerFileSubscribers } from "./events/files/register-file-subscribers.js";
import { registerListShareSubscribers } from "./events/list-shares/register-list-share-subscribers.js";
import { registerListSubscribers } from "./events/lists/register-list-subscribers.js";
import { registerNoteFolderSubscribers } from "./events/note-folders/register-note-folder-subscribers.js";
import { registerNoteShareSubscribers } from "./events/note-shares/register-note-share-subscribers.js";
import { registerNoteSubscribers } from "./events/notes/register-note-subscribers.js";
import type { FastifyInstance } from "fastify";
import { registerRelationsRoutes } from "./http/register-relations-routes.js";
import type { RelationsRouteContext, RelationsSubscriberContext } from "./types.js";

export const relationsModule = {
  name: "relations",
  registerRoutes: (api: FastifyInstance, context: RelationsRouteContext) =>
    registerRelationsRoutes(api, context),
  registerSubscribers: (context: RelationsSubscriberContext) => {
    registerCalendarEventSubscribers(context);
    registerEventGuestSubscribers(context);
    registerFamilyMembershipSubscribers(context);
    registerFileSubscribers(context);
    registerListSubscribers(context);
    registerListShareSubscribers(context);
    registerNoteSubscribers(context);
    registerNoteShareSubscribers(context);
    registerNoteFolderSubscribers(context);
  },
};
