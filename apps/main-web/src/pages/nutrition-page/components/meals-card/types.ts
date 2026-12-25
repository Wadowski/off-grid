// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionView } from "../../../../food/types.js";

export type MealsCardProps = {
  readonly meals: NutritionView["meals"];
  readonly wide: boolean;
};
