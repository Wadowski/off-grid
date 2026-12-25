// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { AsyncStatus } from "../async-resource/types.js";
import type { PLANNER_FOOD_TYPES, UNIT_CHOICE_TO_STORED_UNIT } from "./constants.js";
import type { MealCard } from "../meals/types.js";

import type { components } from "@offgrid/api-client";
import type { AddFoodMealPlanItemRequest, FoodMealPlanScopeFilter } from "@offgrid/contracts";
import type { DisplayUnitCode } from "@offgrid/units";

export type FoodIngredient = components["schemas"]["FoodIngredient"];

export type FoodIngredientCategory = components["schemas"]["FoodIngredientCategory"];

export type FoodNutrient = components["schemas"]["FoodNutrientList"]["nutrients"][number];

export type FoodAllergen = components["schemas"]["FoodAllergenList"]["allergens"][number];

export type FoodDietType = components["schemas"]["FoodDietTypeList"]["dietTypes"][number];

export type FoodNutrientUnit = FoodNutrient["unit"];

export type UnitChoice = keyof typeof UNIT_CHOICE_TO_STORED_UNIT;

export type NutrientDisplayUnit = DisplayUnitCode | "kcal";

export type NutrientInput = {
  readonly amount: string;
  readonly displayUnit: NutrientDisplayUnit;
};

export type IngredientFormValues = {
  readonly name: string;
  readonly categoryCode: string;
  readonly unitChoice: UnitChoice;
  readonly nutrients: Readonly<Record<string, NutrientInput>>;
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
};

export type FoodReferenceData = {
  readonly nutrients: readonly FoodNutrient[];
  readonly allergens: readonly FoodAllergen[];
  readonly dietTypes: readonly FoodDietType[];
  readonly categories: readonly FoodIngredientCategory[];
};

export type IngredientSearchInput = {
  readonly query: string;
  readonly categoryCode: string;
};

export type IngredientErrorTextId =
  | "food.ingredients.errors.saveFailed"
  | "food.ingredients.errors.versionConflict"
  | "food.ingredients.errors.forbidden"
  | "food.ingredients.errors.categoryExists"
  | "food.ingredients.errors.categoryInvalid"
  | "food.ingredients.errors.loadFailed"
  | "food.ingredients.errors.nameRequired"
  | "food.ingredients.errors.categoryRequired"
  | "food.ingredients.errors.nutrientInvalid";

export type UnitChoiceTextIds = {
  readonly label: ParseKeys;
  readonly basis: ParseKeys;
  readonly per: ParseKeys;
  readonly energyPer: ParseKeys;
};

export type NamedCode = {
  readonly code: string;
  readonly name: string;
};

export type IngredientRowValues = {
  readonly categoryName: string | undefined;
  readonly unitChoice: UnitChoice;
  readonly energy: string | undefined;
  readonly protein: string | undefined;
  readonly carbohydrates: string | undefined;
  readonly fat: string | undefined;
  readonly allergenNames: readonly string[];
};

export type FoodReferenceState = {
  readonly reference: FoodReferenceData | undefined;
  readonly status: AsyncStatus;
  readonly reload: () => Promise<void>;
};

export type IngredientSearchState = {
  readonly ingredients: readonly FoodIngredient[];
  readonly status: AsyncStatus;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly isCatalogEmpty: boolean;
  readonly loadMore: () => Promise<void>;
  readonly reload: () => Promise<void>;
};

export type IngredientState = {
  readonly ingredient: FoodIngredient | undefined;
  readonly status: AsyncStatus;
  readonly reload: () => Promise<void>;
};

export type FoodMealPlan = components["schemas"]["FoodMealPlanList"]["plans"][number];

export type FoodMealPlanItem = FoodMealPlan["items"][number];

export type PlanScope = FoodMealPlan["scope"];

export type PlannerItem = FoodMealPlanItem & Pick<FoodMealPlan, "scope" | "canEdit">;

export type MealPlanMember = components["schemas"]["FoodMealPlanAccessList"]["members"][number];

export type PlanScopeChoice = Exclude<FoodMealPlanScopeFilter, "all">;

export type AssigneeSelection = Readonly<Record<string, string>>;

export type AssigneeRequest = NonNullable<AddFoodMealPlanItemRequest["assignees"]>[number];

export type MealPlanMembers = {
  readonly members: readonly MealPlanMember[];
  readonly status: AsyncStatus;
  readonly reload: () => Promise<void>;
};

export type PlanFoodType = (typeof PLANNER_FOOD_TYPES)[number];

export type AddMealPlanItemInput = {
  mealId: string;
  foodType: PlanFoodType;
  versionNumber?: number;
  startTime?: string;
  servings?: number;
  scope?: PlanScope;
  assignees?: AssigneeRequest[];
};

export type NutrientAmount = {
  readonly code: string;
  readonly amountPerServing: number;
  readonly partial: boolean;
};

export type PlannedEnergy = Pick<NutrientAmount, "amountPerServing" | "partial">;

export type EnergyByItem = Readonly<Record<string, PlannedEnergy | undefined>>;

export type DayEnergy = { readonly amount: number; readonly partial: boolean };

export type PlannerMeal = {
  readonly id: string;
  readonly title: string;
  readonly servings: number;
  readonly energy: PlannedEnergy | undefined;
  readonly minutes: number | undefined;
};

export type MealPlanItemMove = { foodType?: PlanFoodType; date?: string };

export type PrepStep = { prepLeadTimeMinutes: number | null; prepLabel: string | null };

export type StepsByVersion = Readonly<Record<string, readonly PrepStep[]>>;

export type FoodMealSearchResult = components["schemas"]["FoodMealList"]["meals"][number];

export type FoodMealType = components["schemas"]["FoodMealTypeList"][number];

export type MealDiscoveryFilters = {
  readonly query: string;
  readonly typeCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
  readonly allergenCodes: readonly string[];
  readonly maxPrepMinutes: number | undefined;
};

export type MealDiscoveryState = {
  readonly cards: readonly MealCard[];
  readonly mealTypes: readonly FoodMealType[];
  readonly status: AsyncStatus;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly loadMore: () => Promise<void>;
  readonly reload: () => Promise<void>;
};

export type PlannerMealsResult = {
  readonly meals: readonly PlannerMeal[];
  readonly search: string;
};

export type PlanEntry = { date: string; startTime: string; servings?: string };

export type FoodMemberNutrition = components["schemas"]["FoodMemberNutrition"];

export type NutritionPeriod = "day" | "week";

export type NutritionAmount = {
  readonly text: string | undefined;
  readonly partial: boolean;
};

export type NutritionBar = {
  readonly date: string;
  readonly valueText: string | undefined;
  readonly ratio: number;
  readonly partial: boolean;
  readonly hasMeals: boolean;
};

export type NutritionRow = {
  readonly code: string;
  readonly name: string;
  readonly total: NutritionAmount;
  readonly average: NutritionAmount;
};

export type NutritionTile = NutritionRow & {
  readonly detailName: string;
  readonly detail: NutritionAmount;
};

export type NutritionDayMeal = FoodMemberNutrition["days"][number]["meals"][number];

export type NutritionMealRow = Pick<
  NutritionDayMeal,
  "itemId" | "mealId" | "foodType" | "title" | "servings"
> & {
  readonly energy: NutritionAmount;
};

export type NutritionView = {
  readonly energy: NutritionAmount;
  readonly averageEnergy: string | undefined;
  readonly daysWithMeals: number;
  readonly mealCount: number;
  readonly bars: readonly NutritionBar[];
  readonly tiles: readonly NutritionTile[];
  readonly micros: readonly NutritionRow[];
  readonly meals: readonly NutritionMealRow[];
  readonly partialMeals: FoodMemberNutrition["partialMeals"];
  readonly allergens: readonly string[];
  readonly dietTypes: readonly { readonly name: string; readonly mealCount: number }[];
};

export type LoadedNutrition = {
  readonly key: string;
  readonly nutrition: FoodMemberNutrition;
};
