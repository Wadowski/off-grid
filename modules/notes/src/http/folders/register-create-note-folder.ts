// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createNoteFolderRequestSchema, noteFolderSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { NO_FAMILY_MESSAGE } from "../../constants.js";
import { createNoteFolder } from "../../application/folders/create-note-folder.js";
import { ownerForScope } from "../../domain/notes/owner-for-scope.js";
import type { NotesRouteContext } from "../../types.js";
import { toActor } from "../notes/to-actor.js";
import { sendNoteFolderFailure } from "./send-note-folder-failure.js";
import { toNoteFolder } from "./to-note-folder.js";

export const registerCreateNoteFolder = (
  api: FastifyInstance,
  context: NotesRouteContext,
): void => {
  api.post(
    "/note-folders",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createNoteFolderRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const actor = toActor(context, request, userId);
      const owner = ownerForScope(body.data.scope, actor);
      if (owner === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      const outcome = await createNoteFolder(context.db, actor, owner, body.data);
      if (outcome.outcome !== "found") {
        return sendNoteFolderFailure(reply, outcome);
      }
      return reply.code(201).send(noteFolderSchema.parse(toNoteFolder(outcome.value)));
    }),
  );
};
