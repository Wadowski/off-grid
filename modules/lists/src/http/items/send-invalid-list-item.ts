// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError } from "@offgrid/http";
import type { FastifyReply } from "fastify";

const MESSAGES = {
  status: "The status is not a status of this list type.",
  assignee: "The assignee cannot see this list.",
} as const;

export const sendInvalidListItem = (reply: FastifyReply, reason: keyof typeof MESSAGES) =>
  sendError(reply, 422, "VALIDATION_FAILED", MESSAGES[reason]);
