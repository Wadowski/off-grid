// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { listShareParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { removeListShare } from "../../application/shares/remove-list-share.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendRemoveListShareOutcome } from "./send-remove-list-share-outcome.js";

export const registerRemoveListShare = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.delete(
    "/lists/:id/shares/:sharedWithUserId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listShareParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await removeListShare(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        params.data.sharedWithUserId,
      );
      return sendRemoveListShareOutcome(reply, outcome);
    }),
  );
};
