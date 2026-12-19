// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listSearchPageSchema, listSearchQuerySchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { searchLists } from "../../application/search-lists.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";

export const registerSearchLists = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.get(
    "/lists/search",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = listSearchQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const page = await searchLists(context.db, toActor(context, request, userId), query.data);
      return reply.send(listSearchPageSchema.parse(page));
    }),
  );
};
