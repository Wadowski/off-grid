// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodLocale, MealPlanItemRecord } from "../../types.js";

export const pickMealPlanItemTitle = (item: MealPlanItemRecord, locale: FoodLocale): string =>
  item.translations.find((translation) => translation.locale === locale)?.title ?? item.baseTitle;
