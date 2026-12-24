// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanListSchema, foodMealPlanRangeQuerySchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listFoodMealPlans } from "../../application/meal-plans/list-food-meal-plans.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealPlanError } from "./send-meal-plan-error.js";
import { toMealPlanResponse } from "./to-meal-plan-response.js";
import { toMealPlanActor } from "./to-meal-plan-actor.js";

export const registerListFoodMealPlans = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/meal-plans",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = foodMealPlanRangeQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      try {
        const { from, to, scope = "mine" } = query.data;
        const actor = toMealPlanActor(context, request, userId);
        const plans = await listFoodMealPlans(context.db, actor, { from, to, scope });
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(
          foodMealPlanListSchema.parse({
            plans: plans.map((plan) => toMealPlanResponse(plan, locale)),
          }),
        );
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
