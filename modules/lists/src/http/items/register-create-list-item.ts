// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createListItemRequestSchema, listItemSchema, listParamsSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createListItem } from "../../application/create-list-item.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { sendInvalidListItem } from "./send-invalid-list-item.js";
import { toListItem } from "./to-list-item.js";

export const registerCreateListItem = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.post(
    "/lists/:id/items",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = createListItemRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await createListItem(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        body.data,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      if (outcome.outcome === "invalid") {
        return sendInvalidListItem(reply, outcome.reason);
      }
      return reply.code(201).send(listItemSchema.parse(toListItem(outcome.value)));
    }),
  );
};
