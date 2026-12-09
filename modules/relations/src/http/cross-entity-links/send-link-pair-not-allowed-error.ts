// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError } from "@offgrid/http";
import type { FastifyReply } from "fastify";

export const sendLinkPairNotAllowedError = (reply: FastifyReply) =>
  sendError(reply, 422, "LINK_PAIR_NOT_ALLOWED", "These two kinds of item cannot be linked.");
