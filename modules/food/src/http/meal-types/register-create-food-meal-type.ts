// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createFoodMealTypeRequestSchema, foodMealTypeSchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { createFoodMealType } from "../../application/meal-types/create-food-meal-type.js";
import type { FoodRouteContext } from "../../types.js";

export const registerCreateFoodMealType = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.post(
    "/food/meal-types",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const body = createFoodMealTypeRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      const outcome = await createFoodMealType(context.db, userId, body.data.name);
      if (outcome.outcome === "invalid") {
        return sendError(
          reply,
          400,
          "VALIDATION_FAILED",
          "The meal type name needs at least one letter or digit.",
        );
      }
      if (outcome.outcome === "conflict") {
        return sendError(reply, 409, "CONFLICT", "A meal type with this name exists.");
      }
      return reply.code(201).send(foodMealTypeSchema.parse(outcome.value));
    }),
  );
};
