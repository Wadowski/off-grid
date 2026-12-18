// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listFoodUnits } from "../application/list-food-units.js";
import type { FoodRouteContext } from "../types.js";

export const registerListFoodUnits = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.get(
    "/food/units",
    withUser(context.currentUserId, async (_request, reply) =>
      reply.send(await listFoodUnits(context.db)),
    ),
  );
};
