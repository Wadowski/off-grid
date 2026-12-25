// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyRequest } from "fastify";
import type { FoodRouteContext, MealPlanActor } from "../../types.js";

export const toMealPlanActor = (
  context: FoodRouteContext,
  request: FastifyRequest,
  userId: string,
): MealPlanActor => ({ userId, familyId: context.currentFamilyId(request) });
