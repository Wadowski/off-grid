// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFoodMealRequestSchema, foodMealSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createFoodMeal } from "../../application/meals/create-food-meal.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealResponse } from "./to-meal-response.js";
import { toMealVersionContent } from "./to-meal-version-content.js";

export const registerCreateFoodMeal = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.post(
    "/food/meals",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createFoodMealRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const meal = await createFoodMeal(context.db, userId, toMealVersionContent(body.data));
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.code(201).send(foodMealSchema.parse(toMealResponse(meal, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
