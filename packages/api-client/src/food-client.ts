// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  CreateFoodIngredientRequest,
  FoodIngredientSearchQuery,
  UpdateFoodIngredientRequest,
} from "@offgrid/contracts";
import {
  createFoodIngredientCategoryRequestSchema,
  createFoodIngredientRequestSchema,
  foodAllergenListSchema,
  foodDietTypeListSchema,
  foodIngredientCategoryListSchema,
  foodIngredientCategorySchema,
  foodIngredientListSchema,
  foodIngredientSchema,
  foodIngredientSearchQuerySchema,
  foodNutrientListSchema,
  foodRoutes,
  foodUnitListSchema,
  updateFoodIngredientRequestSchema,
} from "@offgrid/contracts";
import { fillRoute } from "./fill-route.js";
import { withNoteListQuery } from "./with-note-list-query.js";
import type { ApiClient } from "./types.js";

const ingredientRoute = (ingredientId: string, route: string): string =>
  fillRoute(route, { id: ingredientId });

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
        withNoteListQuery(
          foodRoutes.ingredients,
          foodIngredientSearchQuerySchema.parse(query),
        ),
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
});
