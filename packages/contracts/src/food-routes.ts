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
  meals: "/food/meals",
  mealVersion: "/food/meals/:id/versions/:v",
  mealPlans: "/food/meal-plans",
  mealPlanItems: "/food/meal-plans/:date/items",
  mealPlanItem: "/food/meal-plans/:date/items/:itemId",
  moveMealPlanItem: "/food/meal-plans/:date/items/:itemId/move",
} as const;
