// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodMealPlanDateParamsSchema,
  foodMealPlanSchema,
  setFoodMealPlanNotesRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setMealPlanNotes } from "../../application/meal-plans/set-meal-plan-notes.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealPlanError } from "./send-meal-plan-error.js";
import { toMealPlanResponse } from "./to-meal-plan-response.js";
import { toMealPlanActor } from "./to-meal-plan-actor.js";

export const registerSetFoodMealPlanNotes = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.patch(
    "/food/meal-plans/:date",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealPlanDateParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = setFoodMealPlanNotesRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const plan = await setMealPlanNotes(
          context.db,
          toMealPlanActor(context, request, userId),
          params.data.date,
          body.data,
        );
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodMealPlanSchema.parse(toMealPlanResponse(plan, locale)));
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
