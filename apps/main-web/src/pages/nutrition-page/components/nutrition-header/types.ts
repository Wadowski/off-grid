// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NutritionHeaderProps = {
  readonly wide: boolean;
  readonly date: string;
  readonly onToday: () => void;
};
