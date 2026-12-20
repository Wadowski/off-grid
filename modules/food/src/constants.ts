// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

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
  breakfast: { startTime: "08:00", durationMinutes: 30 },
  lunch: { startTime: "13:00", durationMinutes: 45 },
  dinner: { startTime: "18:00", durationMinutes: 60 },
  snack: { startTime: "16:00", durationMinutes: 15 },
} as const;

export const MEAL_PLAN_ITEM_INCLUDE = {
  plan: { select: { planDate: true } },
  mealVersion: {
    include: {
      translations: true,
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
