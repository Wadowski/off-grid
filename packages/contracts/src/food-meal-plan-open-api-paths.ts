// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { acceptLanguageParameter } from "./food-meal-open-api-paths.js";
import { MAX_PLAN_RANGE_DAYS } from "./food-meal-plan-schemas.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const unauthenticated = errorResponse("UNAUTHENTICATED: no valid session.");

const validationFailed = errorResponse(
  "VALIDATION_FAILED: a path value, query value or body does not match the request schema, the range is longer than 62 days, or the meal version is unknown.",
);

const notFound = errorResponse(
  "NOT_FOUND: the plan, the item, the meal or the meal version does not exist for the caller. Other people's plans and items look the same.",
);

const archivedMeal = errorResponse(
  "CONFLICT: the meal is archived, so it cannot be planned or switched to.",
);

const versionConflict = errorResponse(
  "VERSION_CONFLICT: version is not the current version of the item or the plan, and the body carries currentVersion.",
);

const forbidden = errorResponse(
  "FORBIDDEN: the caller can only view the meal plan of the active family.",
);

const adminOnly = errorResponse(
  "FORBIDDEN: only a family admin can change who can edit the meal plan.",
);

const familyRequired = errorResponse(
  "VALIDATION_FAILED: the request needs an active family, named with the x-offgrid-family-id header.",
);

const dateParameter = {
  name: "date",
  in: "path",
  required: true,
  description: "The plan date, YYYY-MM-DD.",
  schema: { type: "string", format: "date" },
};

const itemIdParameter = {
  name: "itemId",
  in: "path",
  required: true,
  schema: { type: "string", format: "uuid" },
};

const userIdParameter = {
  name: "userId",
  in: "path",
  required: true,
  schema: { type: "string", format: "uuid" },
};

const scopeParameter = {
  name: "scope",
  in: "query",
  required: false,
  description:
    "mine (default) returns the caller's own plans, family the active family's plans and needs an active family, all returns both.",
  schema: { type: "string", enum: ["mine", "family", "all"] },
};

const rangeParameters = [
  {
    name: "from",
    in: "query",
    required: true,
    description: "First day of the range, inclusive, YYYY-MM-DD.",
    schema: { type: "string", format: "date" },
  },
  {
    name: "to",
    in: "query",
    required: true,
    description: `Last day of the range, inclusive, YYYY-MM-DD. The range holds at most ${MAX_PLAN_RANGE_DAYS} days.`,
    schema: { type: "string", format: "date" },
  },
];

export const foodMealPlanOpenApiPaths = {
  "/food/meal-plans": {
    get: {
      operationId: "listFoodMealPlans",
      description:
        "Returns the plans of the chosen scope with their items for the inclusive date range, ordered by date, personal before family, items by start time. Only plans that exist are returned. A date can appear once per scope. Each item keeps its pinned meal version and says whether a newer version exists.",
      parameters: [...rangeParameters, scopeParameter, acceptLanguageParameter],
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlanList") },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  "/food/meal-plans/{date}/items": {
    post: {
      operationId: "addFoodMealPlanItem",
      description:
        "Adds a meal version to the caller's plan or, with scope family, to the active family's plan for the date, creating the plan on first use. Only a family item takes assignees, and a family item with none is for everyone. The version defaults to the meal's current version. The start time and duration default from the food type. The item is pinned to that version.",
      parameters: [dateParameter, acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("AddFoodMealPlanItemRequest") },
      responses: {
        "201": { description: "", content: jsonContent("FoodMealPlanItem") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": archivedMeal,
      },
    },
  },
  "/food/meal-plans/{date}/items/{itemId}": {
    patch: {
      operationId: "updateFoodMealPlanItem",
      description:
        "Changes the time, duration, servings, notes, status or pinned version of an item. The item's version must be sent. A new versionNumber switches the item to another version of the same meal and is the only way the pinned version changes.",
      parameters: [dateParameter, itemIdParameter, acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("UpdateFoodMealPlanItemRequest") },
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlanItem") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": errorResponse(
          "VERSION_CONFLICT: version is stale and the body carries currentVersion. CONFLICT: a version switch targets an archived meal.",
        ),
      },
    },
    delete: {
      operationId: "removeFoodMealPlanItem",
      description: "Removes an item from a plan of the caller or of the active family.",
      parameters: [dateParameter, itemIdParameter],
      responses: {
        "204": { description: "" },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  "/food/meal-plans/{date}/items/{itemId}/move": {
    post: {
      operationId: "moveFoodMealPlanItem",
      description:
        "Moves an item to another food type, another start time, or another date. A date move places the item in the plan of the target date, which is created if missing. The item's version must be sent.",
      parameters: [dateParameter, itemIdParameter, acceptLanguageParameter],
      requestBody: { required: true, content: jsonContent("MoveFoodMealPlanItemRequest") },
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlanItem") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": versionConflict,
      },
    },
  },
  "/food/meal-plans/{date}/items/{itemId}/assignees": {
    put: {
      operationId: "setFoodMealPlanItemAssignees",
      description:
        "Replaces who eats a family item. An empty list means everyone. The item's version must be sent. A personal item takes no assignees.",
      parameters: [dateParameter, itemIdParameter, acceptLanguageParameter],
      requestBody: {
        required: true,
        content: jsonContent("SetFoodMealPlanItemAssigneesRequest"),
      },
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlanItem") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": versionConflict,
      },
    },
  },
  "/food/meal-plan-access": {
    get: {
      operationId: "listFoodMealPlanAccess",
      description:
        "Returns the members of the active family and whether each can edit or only view its meal plan.",
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlanAccessList") },
        "400": familyRequired,
        "401": unauthenticated,
        "403": errorResponse(
          "FORBIDDEN: the caller is not a member of the active family as far as food knows.",
        ),
      },
    },
  },
  "/food/meal-plan-access/{userId}": {
    put: {
      operationId: "setFoodMealPlanAccess",
      description: "Lets a member of the active family edit or only view its meal plan.",
      parameters: [userIdParameter],
      requestBody: { required: true, content: jsonContent("SetFoodMealPlanAccessRequest") },
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlanMemberAccess") },
        "400": familyRequired,
        "401": unauthenticated,
        "403": adminOnly,
        "404": errorResponse("NOT_FOUND: the user is not a member of the active family."),
      },
    },
  },
  "/food/meal-plans/{date}": {
    patch: {
      operationId: "setFoodMealPlanNotes",
      description:
        "Sets or clears the notes of the plan for the date: the caller's own plan, or with scope family the active family's.",
      parameters: [dateParameter],
      requestBody: { required: true, content: jsonContent("SetFoodMealPlanNotesRequest") },
      responses: {
        "200": { description: "", content: jsonContent("FoodMealPlan") },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": versionConflict,
      },
    },
  },
};
