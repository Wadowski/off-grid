// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { trashNoteFolder } from "../../application/folders/trash-note-folder.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendNoteFolderFailure } from "./send-note-folder-failure.js";

export const registerTrashNoteFolder = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.delete(
    "/note-folders/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await trashNoteFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome !== "found") {
        return sendNoteFolderFailure(reply, outcome);
      }
      return reply.code(204).send();
    }),
  );
};
