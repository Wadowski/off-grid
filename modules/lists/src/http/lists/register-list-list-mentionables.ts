// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listMentionableListSchema, listParamsSchema, listsRoutes } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listListMentionables } from "../../application/mentions/list-list-mentionables.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toListMentionableList } from "./to-list-mentionable-list.js";

export const registerListListMentionables = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.get(
    listsRoutes.listMentionables,
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const outcome = await listListMentionables(
        context.db,
        toActor(context, request, userId),
        params.data.id,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      return reply.send(listMentionableListSchema.parse(toListMentionableList(outcome.value)));
    }),
  );
};
