// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_LOCALES } from "../../constants.js";
import type { MealTranslations } from "../../types.js";

export const toMealTranslationRows = (translations: MealTranslations) =>
  FOOD_LOCALES.flatMap((locale) => {
    const translation = translations[locale];
    return translation === undefined
      ? []
      : [{ locale, title: translation.title, description: translation.description }];
  });
