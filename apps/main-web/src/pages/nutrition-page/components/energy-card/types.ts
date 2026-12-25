// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionView } from "../../../../food/types.js";
import type { NutritionReportProps } from "../../types.js";

export type EnergyCardProps = NutritionReportProps;

export type EnergyChartProps = Pick<NutritionReportProps, "wide" | "onOpenDay"> & {
  readonly bars: NutritionView["bars"];
};
