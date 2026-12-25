// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodMealPlanAccessParamsSchema,
  foodMealPlanMemberAccessSchema,
  setFoodMealPlanAccessRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setMealPlanAccess } from "../../application/meal-plan-access/set-meal-plan-access.js";
import type { FoodRouteContext } from "../../types.js";
import { sendMealPlanError } from "../meal-plans/send-meal-plan-error.js";
import { toMealPlanActor } from "../meal-plans/to-meal-plan-actor.js";

export const registerSetFoodMealPlanAccess = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.put(
    "/food/meal-plan-access/:userId",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealPlanAccessParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = setFoodMealPlanAccessRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const member = await setMealPlanAccess(
          context.db,
          toMealPlanActor(context, request, userId),
          params.data.userId,
          body.data.access,
        );
        return reply.send(foodMealPlanMemberAccessSchema.parse(member));
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
