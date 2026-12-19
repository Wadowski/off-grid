// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFoodIngredientRequestSchema, foodIngredientSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createFoodIngredient } from "../../application/ingredients/create-food-ingredient.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendIngredientError } from "./send-ingredient-error.js";
import { toIngredientResponse } from "./to-ingredient-response.js";

export const registerCreateFoodIngredient = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.post(
    "/food/ingredients",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createFoodIngredientRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const ingredient = await createFoodIngredient(context.db, userId, {
          name: body.data.name,
          categoryCode: body.data.categoryCode,
          unit: body.data.unit,
          nutrients: body.data.nutrients ?? [],
          allergenCodes: body.data.allergenCodes ?? [],
          dietTypeCodes: body.data.dietTypeCodes ?? [],
          translations: body.data.translations ?? {},
        });
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply
          .code(201)
          .send(foodIngredientSchema.parse(toIngredientResponse(ingredient, locale)));
      } catch (error) {
        return sendIngredientError(reply, error);
      }
    }),
  );
};
