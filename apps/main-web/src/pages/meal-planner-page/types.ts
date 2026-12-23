// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EnergyByItem, FoodMealPlanItem, PlanFoodType } from "../../food/types.js";

export type PlannerDialog =
  | { kind: "add"; date: string; foodType: PlanFoodType }
  | { kind: "move"; item: FoodMealPlanItem }
  | { kind: "actions"; item: FoodMealPlanItem }
  | null;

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
