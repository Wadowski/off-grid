// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { sharedListsGroupListSchema } from "@offgrid/contracts";
import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listSharedWithMe } from "../../application/shares/list-shared-with-me.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "../lists/to-actor.js";
import { toSharedListsGroups } from "./to-shared-lists-groups.js";

export const registerListSharedWithMe = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  api.get(
    "/lists/shared-with-me",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const groups = await listSharedWithMe(context.db, toActor(context, request, userId));
      return reply.send(sharedListsGroupListSchema.parse(toSharedListsGroups(groups)));
    }),
  );
};
