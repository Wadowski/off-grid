// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DEFAULT_FOOD_LOCALE } from "../constants.js";
import type { FoodLocale, LocalizedNameRow } from "../types.js";

export const pickTranslatedName = (
  translations: readonly LocalizedNameRow[],
  locale: FoodLocale,
): string =>
  translations.find((translation) => translation.locale === locale)?.name ??
  translations.find((translation) => translation.locale === DEFAULT_FOOD_LOCALE)?.name ??
  "";
