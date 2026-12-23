// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealDetailStep } from "../../../../meals/types.js";

export type MealStepsCardProps = {
  readonly steps: readonly MealDetailStep[];
};
