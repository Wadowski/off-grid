// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const formatNutrientAmount = (amount: number): string =>
  String(Math.round(amount * 10) / 10);
