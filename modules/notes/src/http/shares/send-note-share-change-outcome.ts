// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import type { NoteShareChangeOutcome } from "../../types.js";
import { toNoteShare } from "./to-note-share.js";

export const sendNoteShareChangeOutcome = (
  reply: FastifyReply,
  outcome: NoteShareChangeOutcome,
) => {
  if (outcome.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (outcome.outcome === "forbidden") {
    return sendAccessDenied(reply);
  }
  return reply.send(noteShareSchema.parse(toNoteShare(outcome.value)));
};
