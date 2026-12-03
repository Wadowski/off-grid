// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NavIndicatorProps = {
  readonly orientation: "vertical" | "horizontal";
  readonly index: number;
  readonly count: number;
  readonly testId: string;
};
