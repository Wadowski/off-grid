// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  createFoodIngredientCategoryRequestSchema,
  foodIngredientCategorySchema,
} from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createFoodIngredientCategory } from "../application/create-food-ingredient-category.js";
import type { FoodRouteContext } from "../types.js";

export const registerCreateFoodIngredientCategory = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.post(
    "/food/ingredient-categories",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createFoodIngredientCategoryRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await createFoodIngredientCategory(context.db, userId, body.data.name);
      if (outcome.outcome === "invalid") {
        return sendError(
          reply,
          400,
          "VALIDATION_FAILED",
          "The category name needs at least one letter or digit.",
        );
      }
      if (outcome.outcome === "conflict") {
        return sendError(reply, 409, "CONFLICT", "An ingredient category with this name exists.");
      }
      return reply.code(201).send(foodIngredientCategorySchema.parse(outcome.value));
    }),
  );
};
