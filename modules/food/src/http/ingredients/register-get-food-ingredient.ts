// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodIngredientParamsSchema, foodIngredientSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getFoodIngredient } from "../../application/ingredients/get-food-ingredient.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendIngredientError } from "./send-ingredient-error.js";
import { toIngredientResponse } from "./to-ingredient-response.js";

export const registerGetFoodIngredient = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/ingredients/:id",
    withUser(context.currentUserId, async (request, reply) => {
      const params = foodIngredientParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const ingredient = await getFoodIngredient(context.db, params.data.id);
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodIngredientSchema.parse(toIngredientResponse(ingredient, locale)));
      } catch (error) {
        return sendIngredientError(reply, error);
      }
    }),
  );
};
