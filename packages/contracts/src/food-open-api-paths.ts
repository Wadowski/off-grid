// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import {
  foodIngredientParamsSchema,
  foodIngredientSearchQuerySchema,
} from "./food-ingredient-schemas.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const unauthenticated = {
  description: "UNAUTHENTICATED: no valid session.",
  content: jsonContent("ErrorResponse"),
};

const acceptLanguageParameter = {
  name: "Accept-Language",
  in: "header",
  required: false,
  description: "Preferred language. Supported: en, pl. Falls back to en.",
  schema: { type: "string" },
};

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const validationFailed = errorResponse(
  "VALIDATION_FAILED: a path value, query value or body does not match the request schema, or a category, nutrient, allergen or diet type code is unknown.",
);

const forbidden = errorResponse("FORBIDDEN: only the creator of the ingredient may do this.");

const notFound = errorResponse("NOT_FOUND: the ingredient does not exist.");

const ingredientIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(foodIngredientParamsSchema.shape.id),
};

const searchQueryParameters = [
  {
    name: "q",
    in: "query",
    required: false,
    description: "Text to find in the ingredient name or a translated name, ignoring case.",
    schema: z.toJSONSchema(foodIngredientSearchQuerySchema.shape.q.unwrap()),
  },
  {
    name: "category",
    in: "query",
    required: false,
    description: "Only ingredients in this category.",
    schema: z.toJSONSchema(foodIngredientSearchQuerySchema.shape.category.unwrap()),
  },
  {
    name: "allergen",
    in: "query",
    required: false,
    description: "Only ingredients that contain this allergen.",
    schema: z.toJSONSchema(foodIngredientSearchQuerySchema.shape.allergen.unwrap()),
  },
  {
    name: "dietType",
    in: "query",
    required: false,
    description: "Only ingredients tagged with this diet type.",
    schema: z.toJSONSchema(foodIngredientSearchQuerySchema.shape.dietType.unwrap()),
  },
  {
    name: "includeArchived",
    in: "query",
    required: false,
    description: "Archived ingredients are left out unless this is true.",
    schema: { type: "string", enum: ["true", "false"] },
  },
  {
    name: "limit",
    in: "query",
    required: false,
    schema: z.toJSONSchema(foodIngredientSearchQuerySchema.shape.limit),
  },
  {
    name: "cursor",
    in: "query",
    required: false,
    schema: z.toJSONSchema(foodIngredientSearchQuerySchema.shape.cursor.unwrap()),
  },
];

const readOnlyList = (operationId: string, description: string, schemaName: string) => ({
  get: {
    operationId,
    description,
    parameters: [acceptLanguageParameter],
    responses: {
      "200": { description: "", content: jsonContent(schemaName) },
      "401": unauthenticated,
    },
  },
});

export const foodOpenApiPaths = {
  "/food/units": {
    get: {
      operationId: "listFoodUnits",
      description:
        "The units stored in the database (g, ml, piece). Display units are converted in code and are not listed here.",
      responses: {
        "200": { description: "", content: jsonContent("FoodUnitList") },
      },
    },
  },
  "/food/nutrients": readOnlyList(
    "listFoodNutrients",
    "The nutrients a food item can carry, macro first, with names in the requested language.",
    "FoodNutrientList",
  ),
  "/food/allergens": readOnlyList(
    "listFoodAllergens",
    "The 14 EU allergens, with names in the requested language.",
    "FoodAllergenList",
  ),
  "/food/diet-types": readOnlyList(
    "listFoodDietTypes",
    "The diet types, with names in the requested language.",
    "FoodDietTypeList",
  ),
  "/food/ingredient-categories": {
    get: {
      operationId: "listFoodIngredientCategories",
      description:
        "The ingredient categories shared by the whole server, with names in the requested language.",
      parameters: [acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodIngredientCategoryList") },
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createFoodIngredientCategory",
      description:
        "Adds an ingredient category for the whole server. The code is derived from the name.",
      requestBody: {
        required: true,
        content: jsonContent("CreateFoodIngredientCategoryRequest"),
      },
      responses: {
        "201": { description: "", content: jsonContent("FoodIngredientCategory") },
        "400": {
          description: "VALIDATION_FAILED: the name is empty, too long or has no letters.",
          content: jsonContent("ErrorResponse"),
        },
        "401": unauthenticated,
        "409": {
          description: "CONFLICT: a category with this name already exists.",
          content: jsonContent("ErrorResponse"),
        },
      },
    },
  },
  "/food/ingredients": {
    get: {
      operationId: "searchFoodIngredients",
      description:
        "Searches the ingredient library, sorted by name. Archived ingredients are left out unless includeArchived is true. Names follow Accept-Language.",
      parameters: [acceptLanguageParameter, ...searchQueryParameters],
      responses: {
        "200": { description: "", content: jsonContent("FoodIngredientList") },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createFoodIngredient",
      description:
        "Adds an ingredient to the library. A nutrient that is left out stays unknown; zero is stored only when it is sent.",
      parameters: [acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("CreateFoodIngredientRequest") },
      responses: {
        "201": { description: "", content: jsonContent("FoodIngredient") },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  "/food/ingredients/{id}": {
    get: {
      operationId: "getFoodIngredient",
      description: "Returns any ingredient, archived ones included.",
      parameters: [ingredientIdParameter, acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodIngredient") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    patch: {
      operationId: "updateFoodIngredient",
      description:
        "Changes an ingredient. Only the creator may do this. The request carries the current version. A nutrient, allergen, diet type or translation set that is sent replaces the stored set; a set that is left out stays as it is.",
      parameters: [ingredientIdParameter, acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("UpdateFoodIngredientRequest") },
      responses: {
        "200": { description: "", content: jsonContent("FoodIngredient") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": errorResponse(
          "VERSION_CONFLICT: the version is not the current one. CONFLICT: the ingredient is archived.",
        ),
      },
    },
  },
  "/food/ingredients/{id}/archive": {
    post: {
      operationId: "archiveFoodIngredient",
      description:
        "Archives an ingredient. Only the creator may do this. Archiving twice is allowed. The ingredient stays readable.",
      parameters: [ingredientIdParameter, acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodIngredient") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
};
