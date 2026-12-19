// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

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
};
