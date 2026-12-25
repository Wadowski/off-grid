// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionAmount, NutritionPeriod, NutritionView } from "../../food/types.js";

export type NutritionMember = {
  readonly userId: string;
  readonly name: string | undefined;
  readonly initials: string;
};

export type NutritionSelection = {
  readonly date: string;
  readonly period: NutritionPeriod;
  readonly requestedMember: string | null;
};

export type NutritionSelectionChange = {
  readonly date?: string;
  readonly period?: NutritionPeriod;
  readonly member?: string;
};

export type NutritionReportProps = {
  readonly view: NutritionView;
  readonly period: NutritionPeriod;
  readonly date: string;
  readonly wide: boolean;
  readonly onOpenDay: (date: string) => void;
};

export type NutritionAmountTextProps = {
  readonly amount: NutritionAmount;
};
