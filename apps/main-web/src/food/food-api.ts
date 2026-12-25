// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  FoodIngredientSearchQuery,
  FoodMemberNutritionQuery,
  UpdateFoodIngredientRequest,
  CreateFoodIngredientRequest,
  FoodMealSearchQuery,
} from "@offgrid/contracts";
import { webFoodClient } from "../api/web-api-client.js";
import type {
  AddMealPlanItemInput,
  FoodMealPlanItem,
  FoodReferenceData,
  MealPlanItemMove,
} from "./types.js";

export const loadFoodReferenceData = async (): Promise<FoodReferenceData> => {
  const [nutrients, allergens, dietTypes, categories] = await Promise.all([
    webFoodClient.listNutrients(),
    webFoodClient.listAllergens(),
    webFoodClient.listDietTypes(),
    webFoodClient.listCategories(),
  ]);
  return {
    nutrients: nutrients.nutrients,
    allergens: allergens.allergens,
    dietTypes: dietTypes.dietTypes,
    categories: categories.categories,
  };
};

export const searchFoodIngredients = (query: FoodIngredientSearchQuery, signal?: AbortSignal) =>
  webFoodClient.searchIngredients(query, signal);

export const getFoodIngredient = (ingredientId: string) =>
  webFoodClient.getIngredient(ingredientId);

export const createFoodIngredient = (input: CreateFoodIngredientRequest) =>
  webFoodClient.createIngredient(input);

export const updateFoodIngredient = (ingredientId: string, input: UpdateFoodIngredientRequest) =>
  webFoodClient.updateIngredient(ingredientId, input);

export const archiveFoodIngredient = (ingredientId: string) =>
  webFoodClient.archiveIngredient(ingredientId);

export const createFoodCategory = (name: string) => webFoodClient.createCategory(name);

export const listMealPlans = (range: { from: string; to: string }) =>
  webFoodClient.listMealPlans({ ...range, scope: "all" });

export const listMealPlanAccess = () => webFoodClient.listMealPlanAccess();

export const removeMealPlanItem = (date: string, itemId: string) =>
  webFoodClient.removeMealPlanItem(date, itemId);

export const searchFoodMeals = (query: FoodMealSearchQuery, signal?: AbortSignal) =>
  webFoodClient.searchMeals(query, signal);

export const listMealTypes = (signal?: AbortSignal) => webFoodClient.listMealTypes(signal);

export const addMealPlanItem = (date: string, input: AddMealPlanItemInput) =>
  webFoodClient.addMealPlanItem(date, input);

export const moveMealPlanItem = (item: FoodMealPlanItem, change: MealPlanItemMove) =>
  webFoodClient.moveMealPlanItem(item.date, item.id, { version: item.version, ...change });

export const getMealVersion = (mealId: string, versionNumber: number) =>
  webFoodClient.getMealVersion(mealId, versionNumber);

export const getMealVersionNutrition = (mealId: string, versionNumber: number) =>
  webFoodClient.getMealVersionNutrition(mealId, versionNumber);

export const getMemberNutrition = (query: FoodMemberNutritionQuery) =>
  webFoodClient.getMemberNutrition(query);
