// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import type { NoteWriteOutcome, NoteRecord } from "../../types.js";
import { toNote } from "./to-note.js";

export const sendNoteOutcome = (reply: FastifyReply, outcome: NoteWriteOutcome<NoteRecord>) => {
  if (outcome.outcome === "not-found") {
    return sendNotFound(reply);
  }
  if (outcome.outcome === "forbidden") {
    return sendAccessDenied(reply);
  }
  return reply.send(noteSchema.parse(toNote(outcome.value)));
};
