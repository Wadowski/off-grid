// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealParamsSchema, foodMealSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getFoodMeal } from "../../application/meals/get-food-meal.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealResponse } from "./to-meal-response.js";

export const registerGetFoodMeal = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.get(
    "/food/meals/:id",
    withUser(context.currentUserId, async (request, reply) => {
      const params = foodMealParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const meal = await getFoodMeal(context.db, params.data.id);
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodMealSchema.parse(toMealResponse(meal, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
