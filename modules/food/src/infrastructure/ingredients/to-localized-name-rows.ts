// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_LOCALES } from "../../constants.js";
import type { IngredientTranslations, LocalizedNameRow } from "../../types.js";

export const toLocalizedNameRows = (translations: IngredientTranslations): LocalizedNameRow[] =>
  FOOD_LOCALES.flatMap((locale) => {
    const name = translations[locale];
    return name === undefined ? [] : [{ locale, name }];
  });
