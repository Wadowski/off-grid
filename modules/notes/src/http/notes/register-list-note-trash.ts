// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteListSchema, noteTrashListQuerySchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listNoteTrash } from "../../application/notes/list-note-trash.js";
import { INVALID_CURSOR_MESSAGE } from "../../constants.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toNoteListItem } from "./to-note-list-item.js";

export const registerListNoteTrash = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.get(
    "/notes/trash",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = noteTrashListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const outcome = await listNoteTrash(
        context.db,
        toActor(context, request, userId),
        query.data,
      );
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
