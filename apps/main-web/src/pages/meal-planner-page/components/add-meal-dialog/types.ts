// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlanFoodType } from "../../../../food/types.js";
import type { AddMealValues, PlannerFamily } from "../../types.js";

export type AddMealDialogProps = {
  readonly days: readonly string[];
  readonly initialDate: string;
  readonly initialFoodType: PlanFoodType;
  readonly family: PlannerFamily | undefined;
  readonly onClose: () => void;
  readonly onAdd: (values: AddMealValues) => Promise<void>;
};
