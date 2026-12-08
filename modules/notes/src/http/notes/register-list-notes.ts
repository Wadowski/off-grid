// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListQuerySchema, noteListSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import {
  INVALID_CURSOR_MESSAGE,
  NO_FAMILY_MESSAGE,
  UNAVAILABLE_FILTER_MESSAGE,
} from "../../constants.js";
import { listNotes } from "../../application/notes/list-notes.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toNoteListItem } from "./to-note-list-item.js";

export const registerListNotes = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.get(
    "/notes",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = noteListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      if (query.data.hasOpenTodos !== undefined) {
        return sendError(reply, 400, "VALIDATION_FAILED", UNAVAILABLE_FILTER_MESSAGE);
      }
      const outcome = await listNotes(context.db, toActor(context, request, userId), query.data);
      if (outcome.outcome === "no-family") {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      if (outcome.outcome === "invalid-cursor") {
        return sendError(reply, 400, "VALIDATION_FAILED", INVALID_CURSOR_MESSAGE);
      }
      return reply.send(
        noteListSchema.parse({
          items: outcome.value.items.map(toNoteListItem),
          nextCursor: outcome.value.nextCursor,
          total: outcome.value.total,
        }),
      );
    }),
  );
};
