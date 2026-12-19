// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listShareSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import { SHARE_TARGET_REFUSED_MESSAGE } from "../../constants.js";
import type { ShareListOutcome } from "../../types.js";
import { toListShare } from "./to-list-share.js";

export const sendShareListOutcome = (reply: FastifyReply, outcome: ShareListOutcome) => {
  if (outcome.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (outcome.outcome === "forbidden") {
    return sendAccessDenied(reply);
  }
  if (outcome.outcome === "target-refused") {
    return sendError(reply, 400, "VALIDATION_FAILED", SHARE_TARGET_REFUSED_MESSAGE);
  }
  const share = listShareSchema.parse(toListShare(outcome.value));
  return reply.code(outcome.outcome === "created" ? 201 : 200).send(share);
};
