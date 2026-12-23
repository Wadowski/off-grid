// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { foodMealSearchQuerySchema, foodMealVersionParamsSchema } from "./food-meal-schemas.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const unauthenticated = errorResponse("UNAUTHENTICATED: no valid session.");

const validationFailed = errorResponse(
  "VALIDATION_FAILED: a path value, query value or body does not match the request schema, or an ingredient is unknown or archived.",
);

const forbidden = errorResponse("FORBIDDEN: only the creator of the meal may do this.");

const notFound = errorResponse("NOT_FOUND: the meal or the version does not exist.");

export const acceptLanguageParameter = {
  name: "Accept-Language",
  in: "header",
  required: false,
  description: "Preferred language. Supported: en, pl. Falls back to the version's own text.",
  schema: { type: "string" },
};

export const mealIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(foodMealVersionParamsSchema.shape.id),
};

const versionNumberParameter = {
  name: "v",
  in: "path",
  required: true,
  description: "The version number, starting at 1.",
  schema: z.toJSONSchema(foodMealVersionParamsSchema.shape.v),
};

const searchQueryParameters = [
  {
    name: "q",
    in: "query",
    required: false,
    description:
      "Text to find in the title or a translated title of the current version, ignoring case.",
    schema: z.toJSONSchema(foodMealSearchQuerySchema.shape.q.unwrap()),
  },
  {
    name: "type",
    in: "query",
    required: false,
    description:
      "Only meals with this meal type. Repeat the parameter or separate codes with commas to match meals with any of the given types.",
    schema: { type: "array", items: { type: "string" }, maxItems: 10 },
  },
  {
    name: "diet",
    in: "query",
    required: false,
    description:
      "Only meals where every ingredient line has this diet type. Repeat the parameter or separate codes with commas to require all of the given types.",
    schema: { type: "array", items: { type: "string" }, maxItems: 10 },
  },
  {
    name: "excludeAllergen",
    in: "query",
    required: false,
    description:
      "Leaves out meals with any ingredient line, optional ones included, that has one of these allergens. Repeat the parameter or separate codes with commas.",
    schema: { type: "array", items: { type: "string" }, maxItems: 20 },
  },
  {
    name: "maxPrepMinutes",
    in: "query",
    required: false,
    description:
      "Only meals with a prep time of at most this many minutes. Meals without a prep time are left out.",
    schema: { type: "integer", minimum: 0, maximum: 10080 },
  },
  {
    name: "includeArchived",
    in: "query",
    required: false,
    description: "Archived meals are left out unless this is true.",
    schema: { type: "string", enum: ["true", "false"] },
  },
  {
    name: "limit",
    in: "query",
    required: false,
    schema: z.toJSONSchema(foodMealSearchQuerySchema.shape.limit),
  },
  {
    name: "cursor",
    in: "query",
    required: false,
    schema: z.toJSONSchema(foodMealSearchQuerySchema.shape.cursor.unwrap()),
  },
];

export const foodMealOpenApiPaths = {
  "/food/meals": {
    get: {
      operationId: "searchFoodMeals",
      description:
        "Searches the meal library by the title of the current version, sorted by title. Archived meals are left out unless includeArchived is true. All filters apply together. Each meal carries the nutrition per serving of its current version.",
      parameters: [acceptLanguageParameter, ...searchQueryParameters],
      responses: {
        "200": { description: "", content: jsonContent("FoodMealList") },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createFoodMeal",
      description:
        "Creates a meal owned by the caller. Its content is version 1 and the current version.",
      parameters: [acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("CreateFoodMealRequest") },
      responses: {
        "201": { description: "", content: jsonContent("FoodMeal") },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  "/food/meals/{id}": {
    get: {
      operationId: "getFoodMeal",
      description: "Returns any meal with its current version, archived ones included.",
      parameters: [mealIdParameter, acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodMeal") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/food/meals/{id}/versions": {
    post: {
      operationId: "publishFoodMealVersion",
      description:
        "Publishes the next version of a meal and makes it current. Only the creator may do this. The version holds only the content sent. basedOnVersion must be the current version number.",
      parameters: [mealIdParameter, acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("PublishFoodMealVersionRequest") },
      responses: {
        "201": { description: "", content: jsonContent("FoodMealVersion") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": errorResponse(
          "VERSION_CONFLICT: basedOnVersion is not the current version, and the body carries currentVersion. CONFLICT: the meal is archived.",
        ),
      },
    },
  },
  "/food/meals/{id}/versions/{v}": {
    get: {
      operationId: "getFoodMealVersion",
      description: "Returns one version of a meal. Versions never change.",
      parameters: [mealIdParameter, versionNumberParameter, acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodMealVersion") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/food/meals/{id}/versions/{v}/fork": {
    post: {
      operationId: "forkFoodMealVersion",
      description:
        "Copies a version into a new meal owned by the caller. The copy is version 1 of the new meal. Any signed-in person may fork any version, archived meals and the caller's own meals included.",
      parameters: [mealIdParameter, versionNumberParameter, acceptLanguageParameter],
      responses: {
        "201": { description: "", content: jsonContent("FoodMeal") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/food/meals/{id}/archive": {
    post: {
      operationId: "archiveFoodMeal",
      description:
        "Archives a meal. Only the creator may do this. Archiving twice is allowed. The meal stays readable and forkable.",
      parameters: [mealIdParameter, acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodMeal") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
};
