// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listShareSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import type { ShareChangeOutcome } from "../../types.js";
import { toListShare } from "./to-list-share.js";

export const sendListShareChangeOutcome = (reply: FastifyReply, outcome: ShareChangeOutcome) => {
  if (outcome.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (outcome.outcome === "forbidden") {
    return sendAccessDenied(reply);
  }
  return reply.send(listShareSchema.parse(toListShare(outcome.value)));
};
