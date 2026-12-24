// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  addFoodMealPlanItemRequestSchema,
  foodMealPlanItemSchema,
  foodMealPlanDateParamsSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { addMealPlanItem } from "../../application/meal-plans/add-meal-plan-item.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealPlanError } from "./send-meal-plan-error.js";
import { toMealPlanItemResponse } from "./to-meal-plan-response.js";
import { toMealPlanActor } from "./to-meal-plan-actor.js";

export const registerAddFoodMealPlanItem = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.post(
    "/food/meal-plans/:date/items",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealPlanDateParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = addFoodMealPlanItemRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const item = await addMealPlanItem(
          context.db,
          toMealPlanActor(context, request, userId),
          params.data.date,
          body.data,
        );
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply
          .code(201)
          .send(foodMealPlanItemSchema.parse(toMealPlanItemResponse(item, locale)));
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
