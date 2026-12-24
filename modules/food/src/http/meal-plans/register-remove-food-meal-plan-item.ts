// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanItemParamsSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { removeMealPlanItem } from "../../application/meal-plans/remove-meal-plan-item.js";
import type { FoodRouteContext } from "../../types.js";
import { sendMealPlanError } from "./send-meal-plan-error.js";
import { toMealPlanActor } from "./to-meal-plan-actor.js";

export const registerRemoveFoodMealPlanItem = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.delete(
    "/food/meal-plans/:date/items/:itemId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealPlanItemParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        await removeMealPlanItem(
          context.db,
          toMealPlanActor(context, request, userId),
          params.data.date,
          params.data.itemId,
        );
        return reply.code(204).send();
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
