// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { crossEntityLinkSchema, relationsRoutes } from "@offgrid/contracts";
import type { LinkPortOutcome } from "@offgrid/lists";
import type { FastifyRequest } from "fastify";
import { callApiInProcess } from "./call-api-in-process.js";

const LINK_CREATED_STATUSES = [200, 201];
const LINK_REFUSED_STATUSES = [403, 409, 422];

export const linkListPort = async (
  request: FastifyRequest,
  listId: string,
  eventId: string,
): Promise<LinkPortOutcome> => {
  const response = await callApiInProcess(request, "POST", relationsRoutes.crossEntityLinks, {
    sourceType: "list",
    sourceId: listId,
    targetType: "calendar-event",
    targetId: eventId,
  });
  if (LINK_CREATED_STATUSES.includes(response.statusCode)) {
    return { outcome: "linked", link: crossEntityLinkSchema.parse(response.json()) };
  }
  if (response.statusCode === 404) {
    return { outcome: "not-visible" };
  }
  if (LINK_REFUSED_STATUSES.includes(response.statusCode)) {
    return { outcome: "refused", status: response.statusCode };
  }
  return { outcome: "failed" };
};
