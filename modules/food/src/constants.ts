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
