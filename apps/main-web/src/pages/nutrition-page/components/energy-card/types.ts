// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionPeriod, NutritionView } from "../../../../food/types.js";

export type EnergyCardProps = {
  readonly view: NutritionView;
  readonly period: NutritionPeriod;
  readonly date: string;
  readonly wide: boolean;
  readonly onOpenDay: (date: string) => void;
};

export type EnergyChartProps = {
  readonly bars: NutritionView["bars"];
  readonly wide: boolean;
  readonly onOpenDay: (date: string) => void;
};
