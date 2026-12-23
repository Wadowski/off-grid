// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type MealStepPrep = {
  readonly leadTimeHours: number;
  readonly prepLabel: string;
};

export type MealStepRowProps = {
  readonly number: number;
  readonly instruction: string;
  readonly prep?: MealStepPrep;
};
