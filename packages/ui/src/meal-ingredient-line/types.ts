// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type MealIngredientLineProps = {
  readonly name: string;
  readonly quantityLabel: string;
  readonly unitLabel: string;
  readonly onRemove?: () => void;
};
