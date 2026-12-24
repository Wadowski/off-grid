// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  listItemSchema,
  listItemParamsSchema,
  updateListItemRequestSchema,
} from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { updateListItem } from "../../application/update-list-item.js";
import { VersionConflictError } from "../../application/errors/version-conflict-error.js";
import type { ListsRouteContext } from "../../types.js";
import { sendListsConflict } from "../lists/send-lists-conflict.js";
import { toActor } from "../lists/to-actor.js";
import { sendInvalidListItem } from "./send-invalid-list-item.js";
import { toListItem } from "./to-list-item.js";

export const registerUpdateListItem = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.patch(
    "/lists/items/:itemId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listItemParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = updateListItemRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const outcome = await updateListItem(
          context.db,
          toActor(context, request, userId),
          params.data.itemId,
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
        return reply.send(listItemSchema.parse(toListItem(outcome.value)));
      } catch (error) {
        if (error instanceof VersionConflictError) {
          return sendListsConflict(reply, error.currentVersion);
        }
        throw error;
      }
    }),
  );
};
