// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type DayBar = {
  readonly id: string;
  readonly label: string;
  readonly valueLabel: string;
  readonly accessibleName: string;
  readonly ratio: number;
  readonly striped: boolean;
};

export type DayBarChartSize = "default" | "compact";

export type DayBarChartProps = {
  readonly bars: readonly DayBar[];
  readonly onSelect: (id: string) => void;
  readonly size?: DayBarChartSize;
  readonly testId?: string;
};
