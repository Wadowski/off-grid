// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealVersionParamsSchema, foodMealVersionSchema } from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { getFoodMealVersion } from "../../application/meals/get-food-meal-version.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealVersionResponse } from "./to-meal-version-response.js";

export const registerGetFoodMealVersion = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/meals/:id/versions/:v",
    withUser(context.currentUserId, async (request, reply) => {
      const params = foodMealVersionParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      try {
        const version = await getFoodMealVersion(context.db, params.data.id, params.data.v);
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply.send(foodMealVersionSchema.parse(toMealVersionResponse(version, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
