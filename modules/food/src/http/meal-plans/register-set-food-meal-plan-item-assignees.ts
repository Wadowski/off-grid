// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodMealPlanItemParamsSchema,
  foodMealPlanItemSchema,
  setFoodMealPlanItemAssigneesRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setMealPlanItemAssignees } from "../../application/meal-plans/set-meal-plan-item-assignees.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealPlanError } from "./send-meal-plan-error.js";
import { toMealPlanItemResponse } from "./to-meal-plan-response.js";
import { toMealPlanActor } from "./to-meal-plan-actor.js";

export const registerSetFoodMealPlanItemAssignees = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.put(
    "/food/meal-plans/:date/items/:itemId/assignees",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealPlanItemParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = setFoodMealPlanItemAssigneesRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const item = await setMealPlanItemAssignees(
          context.db,
          toMealPlanActor(context, request, userId),
          params.data.date,
          params.data.itemId,
          body.data,
        );
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodMealPlanItemSchema.parse(toMealPlanItemResponse(item, locale)));
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
