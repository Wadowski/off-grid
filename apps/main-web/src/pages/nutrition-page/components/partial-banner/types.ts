// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionView } from "../../../../food/types.js";

export type PartialBannerProps = {
  readonly meals: NutritionView["partialMeals"];
};
