// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FoodIngredientCategory } from "../../../../food/types.js";

export type CategoryAddRowProps = {
  readonly onAdded: (category: FoodIngredientCategory) => void;
  readonly onCancel: () => void;
};
