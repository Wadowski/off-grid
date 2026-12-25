// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type AddMealFieldsProps = {
  readonly narrow: boolean;
  readonly days: readonly string[];
  readonly date: string;
  readonly startTime: string;
  readonly servings: string;
  readonly servingsShown: boolean;
  readonly onDateChange: (date: string) => void;
  readonly onStartTimeChange: (startTime: string) => void;
  readonly onServingsChange: (servings: string) => void;
};
