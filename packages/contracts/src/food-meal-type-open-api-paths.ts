// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { acceptLanguageParameter, mealIdParameter } from "./food-meal-open-api-paths.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const unauthenticated = errorResponse("UNAUTHENTICATED: no valid session.");

export const foodMealTypeOpenApiPaths = {
  "/food/meal-types": {
    get: {
      operationId: "listFoodMealTypes",
      description:
        "The meal types shared by the whole server, with names in the requested language. Sorted by code.",
      parameters: [acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodMealTypeList") },
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createFoodMealType",
      description:
        "Adds a meal type for the whole server. The code is derived from the name. Any signed-in person may add one.",
      requestBody: { required: true, content: jsonContent("CreateFoodMealTypeRequest") },
      responses: {
        "201": { description: "", content: jsonContent("FoodMealType") },
        "400": errorResponse(
          "VALIDATION_FAILED: the name is empty, too long or has no letters or digits.",
        ),
        "401": unauthenticated,
        "409": errorResponse("CONFLICT: a meal type with this name already exists."),
      },
    },
  },
  "/food/meals/{id}/types": {
    put: {
      operationId: "setFoodMealTypes",
      description:
        "Replaces the full set of meal types of a meal. Only the creator may do this. Archived meals can be classified. Changing the types does not create a meal version.",
      parameters: [mealIdParameter, acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("SetFoodMealTypesRequest") },
      responses: {
        "200": { description: "", content: jsonContent("FoodMeal") },
        "400": errorResponse(
          "VALIDATION_FAILED: a path value or body does not match the request schema, or a meal type is unknown.",
        ),
        "401": unauthenticated,
        "403": errorResponse("FORBIDDEN: only the creator of the meal may do this."),
        "404": errorResponse("NOT_FOUND: the meal does not exist."),
      },
    },
  },
};
