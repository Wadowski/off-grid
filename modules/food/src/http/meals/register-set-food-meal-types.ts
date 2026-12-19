// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodMealParamsSchema,
  foodMealSchema,
  setFoodMealTypesRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { setFoodMealTypes } from "../../application/meals/set-food-meal-types.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealResponse } from "./to-meal-response.js";

export const registerSetFoodMealTypes = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.put(
    "/food/meals/:id/types",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = setFoodMealTypesRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const meal = await setFoodMealTypes(
          context.db,
          userId,
          params.data.id,
          body.data.typeCodes,
        );
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodMealSchema.parse(toMealResponse(meal, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
