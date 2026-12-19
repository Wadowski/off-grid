// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealParamsSchema, foodMealSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { archiveFoodMeal } from "../../application/meals/archive-food-meal.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealResponse } from "./to-meal-response.js";

export const registerArchiveFoodMeal = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.post(
    "/food/meals/:id/archive",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const meal = await archiveFoodMeal(context.db, userId, params.data.id);
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodMealSchema.parse(toMealResponse(meal, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
