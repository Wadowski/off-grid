// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listCountsSchema } from "@offgrid/contracts";
import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { countLists } from "../../application/count-lists.js";
import type { ListsRouteContext } from "../../types.js";
import { toActor } from "./to-actor.js";

export const registerCountLists = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.get(
    "/lists/counts",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const counts = await countLists(context.db, toActor(context, request, userId));
      return reply.send(listCountsSchema.parse(counts));
    }),
  );
};
