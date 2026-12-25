// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodMemberNutritionQuerySchema,
  foodMemberNutritionSchema,
  foodRoutes,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getMemberNutrition } from "../../application/nutrition/get-member-nutrition.js";
import type { FoodRouteContext } from "../../types.js";
import { sendMealPlanError } from "../meal-plans/send-meal-plan-error.js";
import { toMealPlanActor } from "../meal-plans/to-meal-plan-actor.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";

export const registerGetFoodNutrition = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.get(
    foodRoutes.nutrition,
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = foodMemberNutritionQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      try {
        const summary = await getMemberNutrition(
          context.db,
          toMealPlanActor(context, request, userId),
          { ...query.data, locale: parseRequestedLocale(request.headers["accept-language"]) },
        );
        return reply.send(
          foodMemberNutritionSchema.parse({ member: query.data.member, ...summary }),
        );
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
