// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  calendarEventSearchQuerySchema,
  calendarEventSearchResultSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { searchCalendarEvents } from "../../application/calendar-events/search-calendar-events.js";
import { eventSearchCursorSchema } from "../../domain/event-search-cursor-schema.js";
import type { CalendarRouteContext } from "../../types.js";
import { toCalendarViewEvent } from "../views/to-calendar-view-event.js";

export const registerSearchCalendarEvents = (
  api: FastifyInstance,
  context: CalendarRouteContext,
): void => {
  api.get(
    "/calendar/events",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = calendarEventSearchQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const cursor =
        query.data.cursor === undefined
          ? undefined
          : eventSearchCursorSchema.safeParse(query.data.cursor);
      if (cursor !== undefined && !cursor.success) {
        return sendValidationFailed(reply, cursor.error);
      }
      const page = await searchCalendarEvents(context.db, userId, {
        query: query.data.query,
        from: query.data.from,
        limit: query.data.limit,
        cursor: cursor?.data,
        order: query.data.order,
      });
      return reply.send(
        calendarEventSearchResultSchema.parse({
          events: page.events.map(toCalendarViewEvent),
          nextCursor: page.nextCursor,
        }),
      );
    }),
  );
};
