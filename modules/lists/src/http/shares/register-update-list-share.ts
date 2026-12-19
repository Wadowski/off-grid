// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listShareParamsSchema, updateListShareRequestSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { updateListShare } from "../../application/shares/update-list-share.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendListShareChangeOutcome } from "./send-list-share-change-outcome.js";

export const registerUpdateListShare = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.patch(
    "/lists/:id/shares/:sharedWithUserId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listShareParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = updateListShareRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await updateListShare(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        params.data.sharedWithUserId,
        body.data.accessType,
      );
      return sendListShareChangeOutcome(reply, outcome);
    }),
  );
};
