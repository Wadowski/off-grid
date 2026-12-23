// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodMealListSchema, foodMealSearchQuerySchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { searchFoodMeals } from "../../application/meals/search-food-meals.js";
import { decodeNameCursor } from "../../domain/names/decode-name-cursor.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { toMealResponse } from "./to-meal-response.js";

export const registerSearchFoodMeals = (api: FastifyInstance, context: FoodRouteContext): void => {
  api.get(
    "/food/meals",
    withUser(context.currentUserId, async (request, reply, userId) => {
      const query = foodMealSearchQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const cursor =
        query.data.cursor === undefined ? undefined : decodeNameCursor(query.data.cursor);
      if (cursor === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", "The cursor is not valid.");
      }
      const {
        type: typeCodes,
        diet: dietTypeCodes,
        excludeAllergen: excludedAllergenCodes,
        ...filters
      } = query.data;
      const page = await searchFoodMeals(context.db, userId, {
        ...filters,
        typeCodes,
        dietTypeCodes,
        excludedAllergenCodes,
        cursor,
      });
      const locale = parseRequestedLocale(request.headers["accept-language"]);
      return reply.send(
        foodMealListSchema.parse({
          meals: page.records.map((record) => ({
            ...toMealResponse(record, locale),
            nutrition: record.nutrition,
          })),
          nextCursor: page.nextCursor,
        }),
      );
    }),
  );
};
