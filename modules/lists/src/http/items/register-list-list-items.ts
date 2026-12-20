// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemPageSchema, listParamsSchema } from "@offgrid/contracts";
import { sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listListItems } from "../../application/items/list-list-items.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { toListItem } from "./to-list-item.js";

export const registerListListItems = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.get(
    "/lists/:id/items",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await listListItems(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome !== "found") {
        return sendNotFound(reply);
      }
      return reply.send(
        listItemPageSchema.parse({ items: outcome.value.map((item) => toListItem(item)) }),
      );
    }),
  );
};
