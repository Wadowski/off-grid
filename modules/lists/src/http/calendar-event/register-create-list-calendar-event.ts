// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  createListCalendarEventRequestSchema,
  listCalendarEventSchema,
  listParamsSchema,
  listsRoutes,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createListCalendarEvent } from "../../application/calendar-event/create-list-calendar-event.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendListCalendarEventError } from "./send-list-calendar-event-error.js";

export const registerCreateListCalendarEvent = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.post(
    listsRoutes.listCalendarEvent,
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = createListCalendarEventRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await createListCalendarEvent(
        context.db,
        context.calendarPorts(request),
        context.logger,
        toActor(context, request, userId),
        params.data.id,
        body.data,
      );
      if (outcome.outcome !== "created") {
        return sendListCalendarEventError(reply, outcome);
      }
      return reply
        .code(201)
        .send(listCalendarEventSchema.parse({ event: outcome.event, link: outcome.link }));
    }),
  );
};
