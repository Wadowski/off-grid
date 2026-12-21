// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  FoodMealPlanItem,
  MealOption,
  MealPlanItemMove,
  PlanFoodType,
} from "../../food/types.js";

export type PlannerDialog =
  | { kind: "add"; date: string; foodType: PlanFoodType }
  | { kind: "move"; item: FoodMealPlanItem }
  | null;

export type PlannedMealCardProps = {
  item: FoodMealPlanItem;
  overdue: readonly string[];
  narrow: boolean;
  onMove: () => void;
  onRemove: () => void;
};

export type MovePlannedMealDialogProps = {
  item: FoodMealPlanItem;
  onCancel: () => void;
  onSave: (change: MealPlanItemMove) => void;
};

export type AddMealDialogProps = {
  meals: readonly MealOption[];
  onCancel: () => void;
  onAdd: (mealId: string) => void;
};
