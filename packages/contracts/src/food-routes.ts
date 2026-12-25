// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const foodRoutes = {
  units: "/food/units",
  nutrients: "/food/nutrients",
  allergens: "/food/allergens",
  dietTypes: "/food/diet-types",
  ingredientCategories: "/food/ingredient-categories",
  ingredients: "/food/ingredients",
  ingredient: "/food/ingredients/:id",
  archiveIngredient: "/food/ingredients/:id/archive",
  mealVersionNutrition: "/food/meals/:id/versions/:v/nutrition",
  mealTypes: "/food/meal-types",
  meals: "/food/meals",
  meal: "/food/meals/:id",
  mealVersions: "/food/meals/:id/versions",
  mealVersion: "/food/meals/:id/versions/:v",
  forkMealVersion: "/food/meals/:id/versions/:v/fork",
  nutrition: "/food/nutrition",
  mealPlans: "/food/meal-plans",
  mealPlanItems: "/food/meal-plans/:date/items",
  mealPlanItem: "/food/meal-plans/:date/items/:itemId",
  moveMealPlanItem: "/food/meal-plans/:date/items/:itemId/move",
  mealPlanItemAssignees: "/food/meal-plans/:date/items/:itemId/assignees",
  mealPlanAccess: "/food/meal-plan-access",
  mealPlanMemberAccess: "/food/meal-plan-access/:userId",
} as const;
