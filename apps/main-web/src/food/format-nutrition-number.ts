// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toFractionDigits } from "./to-fraction-digits.js";

export const formatNutritionNumber = (amount: number): string => {
  const digits = toFractionDigits(amount);
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};
