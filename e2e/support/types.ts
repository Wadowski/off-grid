// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodMemberNutrition } from "@offgrid/contracts";
import type { ListItemBody, StoredList } from "./factories/types.js";

export type PageColumnMeasurement = {
  readonly path: string;
  readonly columnCount: number;
  readonly width: number;
  readonly leftGap: number;
  readonly rightGap: number;
  readonly scrollsSideways: boolean;
};

export type HeldRequests = { releases: Array<() => void>; released: boolean };

export type LinkEndpointKind = "calendar-event" | "file" | "list" | "note";

export type LinkEndpointRef = {
  readonly entityType: LinkEndpointKind;
  readonly entityId: string;
};

export type RecordedLink = {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly hasFile: boolean;
  readonly familyName: string | undefined;
};

export type LinkScenario = {
  readonly links: RecordedLink[];
  readonly familyOfEntity: Map<string, string>;
};

export type EditorPersonRecord = {
  readonly account: import("./web-session.js").WebAccount;
  readonly session: import("./factories/instance-admin.js").Session;
  page?: import("@playwright/test").Page;
};

export type FoodIngredientBody = {
  id: string;
  name: string;
  createdBy: string;
  version: number;
  nutrients: { code: string; amount: number }[];
};

export type FoodIngredientDraft = {
  name: string;
  categoryCode: string;
  unit: string;
  nutrients?: { code: string; amount: number }[];
  allergenCodes?: string[];
  dietTypeCodes?: string[];
  translations?: { en?: string; pl?: string };
};

export type FoodMealVersionBody = {
  mealId: string;
  versionNumber: number;
  title: string;
  ingredients: { ingredientId: string; quantity: number }[];
  steps: FoodMealStepBody[];
  images: { fileId: string; caption: string | null }[];
};

export type FoodMealStepBody = {
  instruction: string;
  durationMinutes: number | null;
  prepLeadTimeMinutes: number | null;
  prepLabel: string | null;
};

export type FoodMealBody = {
  id: string;
  createdBy: string;
  forkedFrom: { mealId: string; versionNumber: number } | null;
  currentVersionNumber: number;
  currentVersion: FoodMealVersionBody;
  typeCodes: string[];
};

export type MealTypeBody = {
  code: string;
  name: string;
};

export type FoodMealDraft = {
  title: string;
  servings: number;
  ingredients: { ingredientId: string; quantity: number }[];
  steps?: {
    instruction: string;
    durationMinutes?: number;
    prepLeadTimeMinutes?: number;
    prepLabel?: string;
  }[];
  images?: { fileId: string; caption?: string }[];
};

export type FoodPlanItemBody = {
  id: string;
  date: string;
  foodType: string;
  startTime: string;
  durationMinutes: number;
  status: string;
  versionNumber: number;
  latestVersionNumber: number;
  newerVersionAvailable: boolean;
  version: number;
};

export type FoodPlanListBody = {
  plans: { date: string; scope?: string; items: FoodPlanItemBody[] }[];
};

export type FoodFamilyPlanItemBody = FoodPlanItemBody & {
  title: string;
  everyone: boolean;
  assignees: { userId: string }[];
};

export type FoodKey = "food" | "foodOther";

export type DiscoveryMeal = { id: string; title: string };

export type CoverPhoto = { id: string; name: string };

export type ListedItem = {
  readonly list: StoredList;
  readonly item: ListItemBody & { readonly text: string; readonly status: string };
};

export type FoodNutritionBody = Pick<
  FoodMemberNutrition,
  "days" | "totals" | "daysWithMeals" | "mealCount" | "partialMeals"
>;

export type FoodMealListBody = {
  meals: FoodMealBody[];
};
