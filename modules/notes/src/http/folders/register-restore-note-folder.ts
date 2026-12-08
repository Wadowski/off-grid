// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderParamsSchema, noteFolderSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { restoreNoteFolder } from "../../application/folders/restore-note-folder.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendNoteFolderFailure } from "./send-note-folder-failure.js";
import { toNoteFolder } from "./to-note-folder.js";

export const registerRestoreNoteFolder = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  api.post(
    "/note-folders/:id/restore",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await restoreNoteFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome !== "found") {
        return sendNoteFolderFailure(reply, outcome);
      }
      return reply.send(noteFolderSchema.parse(toNoteFolder(outcome.value)));
    }),
  );
};
