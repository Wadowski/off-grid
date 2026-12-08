// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  moveNoteFolderRequestSchema,
  moveNoteFolderResultSchema,
  noteFolderParamsSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { moveNoteFolder } from "../../application/folders/move-note-folder.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendNoteFolderFailure } from "./send-note-folder-failure.js";
import { toNoteFolder } from "./to-note-folder.js";

export const registerMoveNoteFolder = (api: FastifyInstance, context: NotesRouteContext): void => {
  api.post(
    "/note-folders/:id/move",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = moveNoteFolderRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await moveNoteFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data,
      );
      if (outcome.outcome !== "found") {
        return sendNoteFolderFailure(reply, outcome);
      }
      return reply.send(
        moveNoteFolderResultSchema.parse({
          folder: toNoteFolder(outcome.value.folder),
          crossOwnerNotice: outcome.value.crossOwnerNotice,
        }),
      );
    }),
  );
};
