// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import {
  CALENDAR_EVENT_INVALID_MESSAGE,
  LIST_EVENT_FORBIDDEN_MESSAGE,
  LIST_EVENT_LINK_FAILED_MESSAGE,
  NOT_SHOPPING_LIST_MESSAGE,
} from "../../constants.js";
import type { ListCalendarEventOutcome } from "../../types.js";

export const sendListCalendarEventError = (
  reply: FastifyReply,
  outcome: Exclude<ListCalendarEventOutcome, { readonly outcome: "created" }>,
) => {
  switch (outcome.outcome) {
    case "not-found":
      return sendNotFound(reply);
    case "forbidden":
      return sendError(reply, 403, "FORBIDDEN", LIST_EVENT_FORBIDDEN_MESSAGE);
    case "not-shopping":
      return sendError(reply, 422, "VALIDATION_FAILED", NOT_SHOPPING_LIST_MESSAGE);
    case "invalid":
      return sendError(reply, 400, "VALIDATION_FAILED", CALENDAR_EVENT_INVALID_MESSAGE);
    case "link-failed":
      return sendError(reply, 502, "LIST_EVENT_LINK_FAILED", LIST_EVENT_LINK_FAILED_MESSAGE);
  }
};
