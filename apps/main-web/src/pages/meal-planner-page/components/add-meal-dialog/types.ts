// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  AssigneeRequest,
  AssigneeSelection,
  PlanFoodType,
  PlanScope,
} from "../../../../food/types.js";
import type { AddMealValues, PlannerFamily } from "../../types.js";

export type FamilyPlanChoice = {
  readonly planChoice: PlannerFamily | undefined;
  readonly chosenFamily: PlannerFamily | undefined;
  readonly target: PlanScope;
  readonly setTarget: (target: PlanScope) => void;
  readonly selection: AssigneeSelection;
  readonly choose: (userId: string, servings: string | undefined) => void;
  readonly assignees: AssigneeRequest[] | undefined;
  readonly blocked: boolean;
};

export type AddMealDialogProps = {
  readonly days: readonly string[];
  readonly initialDate: string;
  readonly initialFoodType: PlanFoodType;
  readonly family: PlannerFamily | undefined;
  readonly onClose: () => void;
  readonly onAdd: (values: AddMealValues) => Promise<void>;
};
