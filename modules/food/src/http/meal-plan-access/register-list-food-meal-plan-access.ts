// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealPlanAccessListSchema } from "@offgrid/contracts";
import { withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { listMealPlanAccess } from "../../application/meal-plan-access/list-meal-plan-access.js";
import type { FoodRouteContext } from "../../types.js";
import { sendMealPlanError } from "../meal-plans/send-meal-plan-error.js";

export const registerListFoodMealPlanAccess = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/meal-plan-access",
    withUser(context.currentUserId, async (request, reply, userId) => {
      try {
        const members = await listMealPlanAccess(context.db, {
          userId,
          familyId: context.currentFamilyId(request),
        });
        return reply.send(foodMealPlanAccessListSchema.parse({ members }));
      } catch (error) {
        return sendMealPlanError(reply, error);
      }
    }),
  );
};
