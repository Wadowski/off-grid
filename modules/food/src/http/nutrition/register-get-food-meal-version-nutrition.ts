// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealVersionParamsSchema, foodMealVersionNutritionSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getFoodMealVersionNutrition } from "../../application/nutrition/get-food-meal-version-nutrition.js";
import type { FoodRouteContext } from "../../types.js";
import { sendMealError } from "../meals/send-meal-error.js";

export const registerGetFoodMealVersionNutrition = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/meals/:id/versions/:v/nutrition",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealVersionParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const nutrition = await getFoodMealVersionNutrition(
          context.db,
          userId,
          params.data.id,
          params.data.v,
        );
        return reply.send(foodMealVersionNutritionSchema.parse(nutrition));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
