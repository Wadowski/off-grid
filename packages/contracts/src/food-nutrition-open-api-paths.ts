// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MAX_PLAN_RANGE_DAYS } from "./constants.js";
import { acceptLanguageParameter } from "./food-meal-open-api-paths.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const dateQueryParameter = (name: string, description: string) => ({
  name,
  in: "query",
  required: true,
  description,
  schema: { type: "string", format: "date" },
});

export const foodNutritionOpenApiPaths = {
  "/food/nutrition": {
    get: {
      operationId: "getFoodMemberNutrition",
      description:
        "Returns the nutrition totals of one member for every date of the inclusive range, computed from the planned meals the member eats in the active family's plan, and from the caller's own plan when the member is the caller. A meal counts the member's assigned servings, or 1. Skipped meals are left out. A total is partial when a counted meal has no value, or only part of a value, for the nutrient.",
      parameters: [
        {
          name: "member",
          in: "query",
          required: true,
          description: "The caller or a current member of the active family.",
          schema: { type: "string", format: "uuid" },
        },
        dateQueryParameter("from", "First day of the range, inclusive, YYYY-MM-DD."),
        dateQueryParameter(
          "to",
          `Last day of the range, inclusive, YYYY-MM-DD. The range holds at most ${MAX_PLAN_RANGE_DAYS} days.`,
        ),
        acceptLanguageParameter,
      ],
      responses: {
        "200": { description: "", content: jsonContent("FoodMemberNutrition") },
        "400": errorResponse("VALIDATION_FAILED: a query value does not match the request schema."),
        "401": errorResponse("UNAUTHENTICATED: no valid session."),
        "404": errorResponse(
          "NOT_FOUND: the person is neither the caller nor a current member of the active family.",
        ),
      },
    },
  },
};
