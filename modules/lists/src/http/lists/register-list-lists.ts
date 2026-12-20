// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listListQuerySchema, listPageSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listLists } from "../../application/list-lists.js";
import { INVALID_CURSOR_MESSAGE } from "../../constants.js";
import { decodeListCursor } from "../../domain/decode-list-cursor.js";
import { isListCursorForSort } from "../../domain/is-list-cursor-for-sort.js";
import { toListSortColumn } from "../../infrastructure/lists/find-list-rows-page.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";
import { toListSummary } from "./to-list-summary.js";

export const registerListLists = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.get(
    "/lists",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = listListQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const cursor = query.data.cursor === undefined ? null : decodeListCursor(query.data.cursor);
      if (
        query.data.cursor !== undefined &&
        (cursor === null || !isListCursorForSort(toListSortColumn(query.data.sort), cursor))
      ) {
        return sendError(reply, 400, "VALIDATION_FAILED", INVALID_CURSOR_MESSAGE);
      }
      const page = await listLists(
        context.db,
        toActor(context, request, userId),
        query.data,
        cursor,
      );
      return reply.send(
        listPageSchema.parse({
          items: page.items.map(toListSummary),
          nextCursor: page.nextCursor,
          total: page.total,
        }),
      );
    }),
  );
};
