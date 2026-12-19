// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { createListShareRequestSchema, listParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { shareList } from "../../application/shares/share-list.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendShareListOutcome } from "./send-share-list-outcome.js";

export const registerShareList = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.post(
    "/lists/:id/shares",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = createListShareRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await shareList(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data,
      );
      return sendShareListOutcome(reply, outcome);
    }),
  );
};
