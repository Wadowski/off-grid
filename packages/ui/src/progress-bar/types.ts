// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ProgressBarTone = "accent" | "good";

export type ProgressBarProps = {
  readonly label: string;
  readonly percent: number;
  readonly tone?: ProgressBarTone;
  readonly testId?: string;
};
