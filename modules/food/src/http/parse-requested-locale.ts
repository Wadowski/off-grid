// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DEFAULT_FOOD_LOCALE, FOOD_LOCALES } from "../constants.js";
import type { FoodLocale } from "../types.js";

const isFoodLocale = (value: string): value is FoodLocale =>
  (FOOD_LOCALES as readonly string[]).includes(value);

export const parseRequestedLocale = (acceptLanguage: string | undefined): FoodLocale => {
  const requested = (acceptLanguage ?? "")
    .split(",")
    .map((entry) => entry.split(";")[0]?.trim().slice(0, 2).toLowerCase() ?? "");
  return requested.find(isFoodLocale) ?? DEFAULT_FOOD_LOCALE;
};
