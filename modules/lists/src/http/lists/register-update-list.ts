// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listParamsSchema, listSchema, updateListRequestSchema } from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { updateList } from "../../application/update-list.js";
import { VersionConflictError } from "../../application/errors/version-conflict-error.js";
import type { ListsRouteContext } from "../../types.js";
import { sendListsConflict } from "./send-lists-conflict.js";
import { toActor } from "./to-actor.js";
import { toList } from "./to-list.js";

export const registerUpdateList = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.patch(
    "/lists/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = listParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = updateListRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const outcome = await updateList(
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
        return reply.send(listSchema.parse(toList(outcome.value)));
      } catch (error) {
        if (error instanceof VersionConflictError) {
          return sendListsConflict(reply, error.currentVersion);
        }
        throw error;
      }
    }),
  );
};
