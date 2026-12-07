// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError } from "@offgrid/http";
import type { FastifyReply } from "fastify";

export const sendForbiddenLinkError = (reply: FastifyReply) =>
  sendError(
    reply,
    403,
    "FORBIDDEN",
    "You can only view this note, so you cannot change its links.",
  );
