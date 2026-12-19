// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodIngredientParamsSchema,
  foodIngredientSchema,
  updateFoodIngredientRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { updateFoodIngredient } from "../../application/ingredients/update-food-ingredient.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendIngredientError } from "./send-ingredient-error.js";
import { toIngredientResponse } from "./to-ingredient-response.js";

export const registerUpdateFoodIngredient = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.patch(
    "/food/ingredients/:id",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodIngredientParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = updateFoodIngredientRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const ingredient = await updateFoodIngredient(
          context.db,
          userId,
          params.data.id,
          body.data,
        );
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodIngredientSchema.parse(toIngredientResponse(ingredient, locale)));
      } catch (error) {
        return sendIngredientError(reply, error);
      }
    }),
  );
};
