// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  listItemSuggestionListQuerySchema,
  listItemSuggestionPageSchema,
  listParamsSchema,
  listsRoutes,
} from "@offgrid/contracts";
import { sendError, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listItemSuggestions } from "../../application/suggestions/list-item-suggestions.js";
import { INVALID_CURSOR_MESSAGE } from "../../constants.js";
import { decodeSuggestionCursor } from "../../domain/suggestions/decode-suggestion-cursor.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";

export const registerListItemSuggestions = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.get(
    listsRoutes.listItemSuggestions,
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const query = listItemSuggestionListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const cursor =
        query.data.cursor === undefined ? null : decodeSuggestionCursor(query.data.cursor);
      if (query.data.cursor !== undefined && cursor === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", INVALID_CURSOR_MESSAGE);
      }
      const outcome = await listItemSuggestions(
        context.db,
        toActor(context, request, userId),
        params.data.id,
        query.data,
        cursor,
      );
      if (outcome.outcome !== "found") {
        return sendNotFound(reply);
      }
      return reply.send(listItemSuggestionPageSchema.parse(outcome.value));
    }),
  );
};
