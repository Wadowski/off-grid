// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  CreateFoodMealRequest,
  AddFoodMealPlanItemRequest,
  FoodMealSearchQuery,
  CreateFoodIngredientRequest,
  FoodIngredientSearchQuery,
  FoodMemberNutritionQuery,
  MoveFoodMealPlanItemRequest,
  PublishFoodMealVersionRequest,
  FoodMealPlanScopeFilter,
  SetFoodMealPlanAccessRequest,
  SetFoodMealPlanItemAssigneesRequest,
  UpdateFoodIngredientRequest,
} from "@offgrid/contracts";
import {
  createFoodMealRequestSchema,
  foodMealSchema,
  foodMealVersionNutritionSchema,
  foodMemberNutritionQuerySchema,
  foodMemberNutritionSchema,
  publishFoodMealVersionRequestSchema,
  addFoodMealPlanItemRequestSchema,
  foodMealPlanItemSchema,
  foodMealPlanListSchema,
  moveFoodMealPlanItemRequestSchema,
  createFoodIngredientCategoryRequestSchema,
  createFoodIngredientRequestSchema,
  foodAllergenListSchema,
  foodDietTypeListSchema,
  foodIngredientCategoryListSchema,
  foodIngredientCategorySchema,
  foodIngredientListSchema,
  foodIngredientSchema,
  foodIngredientSearchQuerySchema,
  foodMealListSchema,
  foodMealTypeListSchema,
  foodMealVersionSchema,
  foodMealSearchQuerySchema,
  foodNutrientListSchema,
  foodRoutes,
  foodUnitListSchema,
  foodMealPlanAccessListSchema,
  foodMealPlanMemberAccessSchema,
  setFoodMealPlanAccessRequestSchema,
  setFoodMealPlanItemAssigneesRequestSchema,
  updateFoodIngredientRequestSchema,
} from "@offgrid/contracts";
import { fillRoute } from "./fill-route.js";
import { withNoteListQuery } from "./with-note-list-query.js";
import type { ApiClient } from "./types.js";

const ingredientRoute = (ingredientId: string, route: string): string =>
  fillRoute(route, { id: ingredientId });

const mealRoute = (mealId: string, route: string): string => fillRoute(route, { id: mealId });

const mealVersionRoute = (mealId: string, versionNumber: number, route: string): string =>
  fillRoute(route, { id: mealId, v: String(versionNumber) });

const mealPlanItemRoute = (date: string, itemId: string, route: string): string =>
  fillRoute(route, { date, itemId });

export const createFoodClient = (client: ApiClient) => ({
  listUnits: async () => foodUnitListSchema.parse(await client.request("GET", foodRoutes.units)),

  listNutrients: async () =>
    foodNutrientListSchema.parse(await client.request("GET", foodRoutes.nutrients)),

  listAllergens: async () =>
    foodAllergenListSchema.parse(await client.request("GET", foodRoutes.allergens)),

  listDietTypes: async () =>
    foodDietTypeListSchema.parse(await client.request("GET", foodRoutes.dietTypes)),

  listCategories: async () =>
    foodIngredientCategoryListSchema.parse(
      await client.request("GET", foodRoutes.ingredientCategories),
    ),

  createCategory: async (name: string) =>
    foodIngredientCategorySchema.parse(
      await client.request(
        "POST",
        foodRoutes.ingredientCategories,
        createFoodIngredientCategoryRequestSchema.parse({ name }),
      ),
    ),

  searchIngredients: async (query: FoodIngredientSearchQuery, signal?: AbortSignal) =>
    foodIngredientListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(foodRoutes.ingredients, foodIngredientSearchQuerySchema.parse(query)),
        undefined,
        undefined,
        signal,
      ),
    ),

  getIngredient: async (ingredientId: string) =>
    foodIngredientSchema.parse(
      await client.request("GET", ingredientRoute(ingredientId, foodRoutes.ingredient)),
    ),

  createIngredient: async (input: CreateFoodIngredientRequest) =>
    foodIngredientSchema.parse(
      await client.request(
        "POST",
        foodRoutes.ingredients,
        createFoodIngredientRequestSchema.parse(input),
      ),
    ),

  updateIngredient: async (ingredientId: string, input: UpdateFoodIngredientRequest) =>
    foodIngredientSchema.parse(
      await client.request(
        "PATCH",
        ingredientRoute(ingredientId, foodRoutes.ingredient),
        updateFoodIngredientRequestSchema.parse(input),
      ),
    ),

  archiveIngredient: async (ingredientId: string) =>
    foodIngredientSchema.parse(
      await client.request("POST", ingredientRoute(ingredientId, foodRoutes.archiveIngredient)),
    ),

  listMealPlans: async (
    range: { from: string; to: string; scope?: FoodMealPlanScopeFilter },
    signal?: AbortSignal,
  ) =>
    foodMealPlanListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(foodRoutes.mealPlans, range),
        undefined,
        undefined,
        signal,
      ),
    ),

  setMealPlanItemAssignees: async (
    date: string,
    itemId: string,
    input: SetFoodMealPlanItemAssigneesRequest,
  ) =>
    foodMealPlanItemSchema.parse(
      await client.request(
        "PUT",
        mealPlanItemRoute(date, itemId, foodRoutes.mealPlanItemAssignees),
        setFoodMealPlanItemAssigneesRequestSchema.parse(input),
      ),
    ),

  listMealPlanAccess: async (signal?: AbortSignal) =>
    foodMealPlanAccessListSchema.parse(
      await client.request("GET", foodRoutes.mealPlanAccess, undefined, undefined, signal),
    ),

  setMealPlanAccess: async (userId: string, input: SetFoodMealPlanAccessRequest) =>
    foodMealPlanMemberAccessSchema.parse(
      await client.request(
        "PUT",
        fillRoute(foodRoutes.mealPlanMemberAccess, { userId }),
        setFoodMealPlanAccessRequestSchema.parse(input),
      ),
    ),

  addMealPlanItem: async (date: string, input: AddFoodMealPlanItemRequest) =>
    foodMealPlanItemSchema.parse(
      await client.request(
        "POST",
        fillRoute(foodRoutes.mealPlanItems, { date }),
        addFoodMealPlanItemRequestSchema.parse(input),
      ),
    ),

  moveMealPlanItem: async (date: string, itemId: string, input: MoveFoodMealPlanItemRequest) =>
    foodMealPlanItemSchema.parse(
      await client.request(
        "POST",
        mealPlanItemRoute(date, itemId, foodRoutes.moveMealPlanItem),
        moveFoodMealPlanItemRequestSchema.parse(input),
      ),
    ),

  removeMealPlanItem: async (date: string, itemId: string) => {
    await client.request("DELETE", mealPlanItemRoute(date, itemId, foodRoutes.mealPlanItem));
  },

  searchMeals: async (query: FoodMealSearchQuery, signal?: AbortSignal) => {
    const { includeArchived, ...filters } = foodMealSearchQuerySchema.parse(query);
    return foodMealListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(foodRoutes.meals, {
          ...filters,
          includeArchived: includeArchived || undefined,
        }),
        undefined,
        undefined,
        signal,
      ),
    );
  },

  listMealTypes: async (signal?: AbortSignal) =>
    foodMealTypeListSchema.parse(
      await client.request("GET", foodRoutes.mealTypes, undefined, undefined, signal),
    ),

  getMealVersion: async (mealId: string, versionNumber: number) =>
    foodMealVersionSchema.parse(
      await client.request(
        "GET",
        fillRoute(foodRoutes.mealVersion, { id: mealId, v: String(versionNumber) }),
      ),
    ),
  getMeal: async (mealId: string) =>
    foodMealSchema.parse(await client.request("GET", mealRoute(mealId, foodRoutes.meal))),

  createMeal: async (input: CreateFoodMealRequest) =>
    foodMealSchema.parse(
      await client.request("POST", foodRoutes.meals, createFoodMealRequestSchema.parse(input)),
    ),

  publishMealVersion: async (mealId: string, input: PublishFoodMealVersionRequest) =>
    foodMealVersionSchema.parse(
      await client.request(
        "POST",
        mealRoute(mealId, foodRoutes.mealVersions),
        publishFoodMealVersionRequestSchema.parse(input),
      ),
    ),

  forkMealVersion: async (mealId: string, versionNumber: number) =>
    foodMealSchema.parse(
      await client.request(
        "POST",
        mealVersionRoute(mealId, versionNumber, foodRoutes.forkMealVersion),
      ),
    ),

  getMemberNutrition: async (query: FoodMemberNutritionQuery, signal?: AbortSignal) =>
    foodMemberNutritionSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(foodRoutes.nutrition, foodMemberNutritionQuerySchema.parse(query)),
        undefined,
        undefined,
        signal,
      ),
    ),

  getMealVersionNutrition: async (mealId: string, versionNumber: number) =>
    foodMealVersionNutritionSchema.parse(
      await client.request(
        "GET",
        fillRoute(foodRoutes.mealVersionNutrition, { id: mealId, v: String(versionNumber) }),
      ),
    ),
});
