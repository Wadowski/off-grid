// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventSchema, calendarRoutes } from "@offgrid/contracts";
import type { CalendarEventBody, CreateEventPortOutcome } from "@offgrid/lists";
import type { FastifyRequest } from "fastify";
import { callApiInProcess } from "./call-api-in-process.js";
import { toRoutePath } from "./to-route-path.js";

export const createEventPort = async (
  request: FastifyRequest,
  calendarId: string,
  body: CalendarEventBody,
): Promise<CreateEventPortOutcome> => {
  const response = await callApiInProcess(
    request,
    "POST",
    toRoutePath(calendarRoutes.calendarEvents, calendarId),
    body,
  );
  switch (response.statusCode) {
    case 201:
      return { outcome: "created", event: calendarEventSchema.parse(response.json()) };
    case 404:
      return { outcome: "not-found" };
    case 403:
      return { outcome: "forbidden" };
    case 400:
    case 409:
      return { outcome: "invalid" };
    default:
      throw new Error(`calendar event creation answered ${response.statusCode}`);
  }
};
