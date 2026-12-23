// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDiscoveryFilters, FoodMealType } from "../../../../food/types.js";

export type MealFiltersDialogProps = {
  readonly filters: MealDiscoveryFilters;
  readonly mealTypes: readonly FoodMealType[];
  readonly onChange: (filters: MealDiscoveryFilters) => void;
  readonly onClose: () => void;
};
