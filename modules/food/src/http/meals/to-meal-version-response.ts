// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodLocale, MealTranslations, MealVersionRecord } from "../../types.js";

const toTranslationsResponse = (translations: MealTranslations) =>
  Object.fromEntries(
    Object.entries(translations).map(([locale, translation]) => [
      locale,
      {
        title: translation.title,
        ...(translation.description === null ? {} : { description: translation.description }),
      },
    ]),
  );

export const toMealVersionResponse = (version: MealVersionRecord, locale: FoodLocale) => {
  const translation = version.translations[locale];
  return {
    mealId: version.mealId,
    versionNumber: version.versionNumber,
    title: translation?.title ?? version.title,
    description: translation?.description ?? version.description,
    servings: version.servings,
    prepMinutes: version.prepMinutes,
    cookMinutes: version.cookMinutes,
    difficulty: version.difficulty,
    coverFileId: version.coverFileId,
    ingredients: version.ingredients,
    steps: version.steps,
    images: version.images,
    translations: toTranslationsResponse(version.translations),
    createdAt: version.createdAt.toISOString(),
  };
};
