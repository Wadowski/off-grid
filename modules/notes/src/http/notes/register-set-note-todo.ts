// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteParamsSchema, setNoteTodoRequestSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setNoteTodo } from "../../application/notes/set-note-todo.js";
import type { NotesRouteContext } from "../../types.js";
import { sendNoteOutcome } from "./send-note-outcome.js";
import { toActor } from "./to-actor.js";

export const registerSetNoteTodo = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.put(
    "/notes/:id/todo",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = setNoteTodoRequestSchema.safeParse(request.body ?? {});
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await setNoteTodo(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data.dueOn ?? null,
      );
      return sendNoteOutcome(reply, outcome);
    }),
  );
};
