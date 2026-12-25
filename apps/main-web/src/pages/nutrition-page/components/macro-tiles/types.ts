// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionPeriod, NutritionView } from "../../../../food/types.js";

export type MacroTilesProps = {
  readonly tiles: NutritionView["tiles"];
  readonly period: NutritionPeriod;
  readonly wide: boolean;
};
