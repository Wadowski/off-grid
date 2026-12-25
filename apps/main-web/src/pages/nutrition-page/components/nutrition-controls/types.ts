// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionPeriod } from "../../../../food/types.js";
import type { NutritionMember } from "../../types.js";

export type NutritionControlsProps = {
  readonly wide: boolean;
  readonly members: readonly NutritionMember[];
  readonly memberId: string | undefined;
  readonly period: NutritionPeriod;
  readonly from: string;
  readonly to: string;
  readonly onSelectMember: (userId: string) => void;
  readonly onSelectPeriod: (period: NutritionPeriod) => void;
  readonly onStep: (days: number) => void;
};
