// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  foodMealParamsSchema,
  foodMealVersionSchema,
  publishFoodMealVersionRequestSchema,
} from "@offgrid/contracts";
import { sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { publishFoodMealVersion } from "../../application/meals/publish-food-meal-version.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { sendMealError } from "./send-meal-error.js";
import { toMealVersionContent } from "./to-meal-version-content.js";
import { toMealVersionResponse } from "./to-meal-version-response.js";

export const registerPublishFoodMealVersion = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.post(
    "/food/meals/:id/versions",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const params = foodMealParamsSchema.safeParse(request.params);
      if (!params.success) {
        return sendValidationFailed(reply, params.error);
      }
      const body = publishFoodMealVersionRequestSchema.safeParse(request.body);
      if (!body.success) {
        return sendValidationFailed(reply, body.error);
      }
      try {
        const version = await publishFoodMealVersion(context.db, userId, params.data.id, {
          basedOnVersion: body.data.basedOnVersion,
          content: toMealVersionContent(body.data),
        });
        const locale = parseRequestedLocale(request.headers["accept-language"]);
        return reply
          .code(201)
          .send(foodMealVersionSchema.parse(toMealVersionResponse(version, locale)));
      } catch (error) {
        return sendMealError(reply, error);
      }
    }),
  );
};
