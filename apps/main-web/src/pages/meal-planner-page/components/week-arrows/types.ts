// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type WeekArrowsProps = {
  readonly from: string;
  readonly to: string;
  readonly spread: boolean;
  readonly period?: "day" | "week";
  readonly touch?: boolean;
  readonly onStep: (days: number) => void;
};
