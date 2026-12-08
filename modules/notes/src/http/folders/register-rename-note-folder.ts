// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  noteFolderParamsSchema,
  noteFolderSchema,
  renameNoteFolderRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { renameNoteFolder } from "../../application/folders/rename-note-folder.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendNoteFolderFailure } from "./send-note-folder-failure.js";
import { toNoteFolder } from "./to-note-folder.js";

export const registerRenameNoteFolder = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  api.patch(
    "/note-folders/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = noteFolderParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = renameNoteFolderRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await renameNoteFolder(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data.name,
      );
      if (outcome.outcome !== "found") {
        return sendNoteFolderFailure(reply, outcome);
      }
      return reply.send(noteFolderSchema.parse(toNoteFolder(outcome.value)));
    }),
  );
};
