// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_PLAN_DEFAULT_START_TIMES } from "@offgrid/contracts";

export const FOOD_LOCALES = ["en", "pl"] as const;

export const DEFAULT_FOOD_LOCALE = "en";

export const UNIQUE_VIOLATION_CODE = "P2002";

export const MEAL_VERSION_INCLUDE = {
  ingredients: { orderBy: { sortOrder: "asc" as const } },
  steps: { orderBy: { sortOrder: "asc" as const } },
  images: { orderBy: { sortOrder: "asc" as const } },
  translations: true,
};

export const MEAL_INCLUDE = {
  currentVersion: { include: MEAL_VERSION_INCLUDE },
  forkedFromVersion: { select: { mealId: true, versionNumber: true } },
  mealTypes: { select: { mealTypeCode: true } },
};

export const MEAL_PLAN_SLOTS = {
  breakfast: { startTime: FOOD_PLAN_DEFAULT_START_TIMES.breakfast, durationMinutes: 30 },
  lunch: { startTime: FOOD_PLAN_DEFAULT_START_TIMES.lunch, durationMinutes: 45 },
  dinner: { startTime: FOOD_PLAN_DEFAULT_START_TIMES.dinner, durationMinutes: 60 },
  snack: { startTime: FOOD_PLAN_DEFAULT_START_TIMES.snack, durationMinutes: 15 },
} as const;

export const MEAL_PLAN_ITEM_INCLUDE = {
  plan: { select: { planDate: true } },
  assignees: {
    select: { memberUserId: true, servings: true },
    orderBy: { memberUserId: "asc" as const },
  },
  mealVersion: {
    include: {
      translations: true,
      steps: {
        where: { prepLeadTimeMinutes: { not: null } },
        orderBy: { sortOrder: "asc" as const },
      },
      meal: {
        select: {
          archivedAt: true,
          currentVersion: { select: { versionNumber: true } },
        },
      },
    },
  },
};

export const MEAL_PLAN_ITEMS_ORDER_BY = [{ startTime: "asc" as const }, { id: "asc" as const }];

export const DEFAULT_MEMBER_SERVINGS = 1;

export const ENERGY_NUTRIENT_CODE = "energy";
