// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarRoutes } from "@offgrid/contracts";
import type { RemoveEventPortOutcome } from "@offgrid/lists";
import type { FastifyRequest } from "fastify";
import { callApiInProcess } from "./call-api-in-process.js";
import { toRoutePath } from "./to-route-path.js";

export const removeEventPort = async (
  request: FastifyRequest,
  eventId: string,
): Promise<RemoveEventPortOutcome> => {
  const response = await callApiInProcess(
    request,
    "DELETE",
    toRoutePath(calendarRoutes.calendarEvent, eventId),
  );
  if (response.statusCode === 204 || response.statusCode === 404) {
    return { outcome: "removed" };
  }
  return { outcome: "failed" };
};
