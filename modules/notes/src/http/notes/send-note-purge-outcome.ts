// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendAccessDenied, sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import { NOT_TRASHED_MESSAGE } from "../../constants.js";
import type { NotePurgeOutcome } from "../../types.js";

export const sendNotePurgeOutcome = (reply: FastifyReply, outcome: NotePurgeOutcome) => {
  if (outcome.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (outcome.outcome === "forbidden") {
    return sendAccessDenied(reply);
  }
  if (outcome.outcome === "not-trashed") {
    return sendError(reply, 409, "NOT_TRASHED", NOT_TRASHED_MESSAGE);
  }
  return reply.code(204).send();
};
