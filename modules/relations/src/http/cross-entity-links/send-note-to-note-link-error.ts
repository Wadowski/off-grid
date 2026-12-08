// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError } from "@offgrid/http";
import type { FastifyReply } from "fastify";

export const sendNoteToNoteLinkError = (reply: FastifyReply) =>
  sendError(reply, 422, "NOTE_TO_NOTE_LINK", "A note cannot be linked to another note.");
