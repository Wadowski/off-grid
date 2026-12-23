// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  EnergyByItem,
  FoodMealPlanItem,
  MealOption,
  MealPlanItemMove,
  PlanFoodType,
} from "../../food/types.js";

export type PlannerDialog =
  { kind: "add"; date: string } | { kind: "move"; item: FoodMealPlanItem } | null;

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
  onAdd: (mealId: string, foodType: PlanFoodType) => void;
};

export type PlannedMealHandlers = {
  readonly onView: (item: FoodMealPlanItem) => void;
  readonly onMove: (item: FoodMealPlanItem) => void;
  readonly onRemove: (item: FoodMealPlanItem) => void;
};

export type PlannerViewProps = PlannedMealHandlers & {
  readonly days: readonly string[];
  readonly today: string;
  readonly itemsOn: (date: string) => readonly FoodMealPlanItem[];
  readonly energyByItem: EnergyByItem;
  readonly overdueByItem: Readonly<Record<string, readonly string[]>>;
  readonly onAdd: (date: string, foodType: PlanFoodType) => void;
};

export type AddMealValues = {
  readonly date: string;
  readonly foodType: PlanFoodType;
  readonly mealId: string;
  readonly startTime: string;
  readonly servings: number;
};
