// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const fractionDigitsOf = (amount: number): number => {
  if (amount === 0 || amount >= 10) {
    return 0;
  }
  return amount < 1 ? 2 : 1;
};

export const formatNutritionNumber = (amount: number): string => {
  const digits = fractionDigitsOf(amount);
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};
