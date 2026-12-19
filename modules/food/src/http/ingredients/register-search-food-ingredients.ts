// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { foodIngredientListSchema, foodIngredientSearchQuerySchema } from "@offgrid/contracts";
import { sendError, sendValidationFailed, withUser } from "@offgrid/http";
import type { FastifyInstance } from "fastify";
import { searchFoodIngredients } from "../../application/ingredients/search-food-ingredients.js";
import { decodeIngredientCursor } from "../../domain/ingredients/decode-ingredient-cursor.js";
import type { FoodRouteContext } from "../../types.js";
import { parseRequestedLocale } from "../parse-requested-locale.js";
import { toIngredientResponse } from "./to-ingredient-response.js";

export const registerSearchFoodIngredients = (
  api: FastifyInstance,
  context: FoodRouteContext,
): void => {
  api.get(
    "/food/ingredients",
    withUser(context.currentUserId, async (request, reply) => {
      const query = foodIngredientSearchQuerySchema.safeParse(request.query);
      if (!query.success) {
        return sendValidationFailed(reply, query.error);
      }
      const cursor =
        query.data.cursor === undefined ? undefined : decodeIngredientCursor(query.data.cursor);
      if (cursor === null) {
        return sendError(reply, 400, "VALIDATION_FAILED", "The cursor is not valid.");
      }
      const page = await searchFoodIngredients(context.db, { ...query.data, cursor });
      const locale = parseRequestedLocale(request.headers["accept-language"]);
      return reply.send(
        foodIngredientListSchema.parse({
          ingredients: page.records.map((record) => toIngredientResponse(record, locale)),
          nextCursor: page.nextCursor,
        }),
      );
    }),
  );
};
