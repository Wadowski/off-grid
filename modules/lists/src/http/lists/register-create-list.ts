// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createListRequestSchema, listSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createList } from "../../application/create-list.js";
import { NO_FAMILY_MESSAGE } from "../../constants.js";
import { ownerForScope } from "../../domain/owner-for-scope.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toList } from "./to-list.js";

export const registerCreateList = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.post(
    "/lists",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createListRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const actor = toActor(context, request, userId);
      const owner = ownerForScope(body.data.scope, actor);
      if (owner === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", NO_FAMILY_MESSAGE);
      }
      const list = await createList(context.db, actor, owner, body.data);
      return reply.code(201).send(listSchema.parse(toList(list)));
    }),
  );
};
