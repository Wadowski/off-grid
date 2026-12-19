// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListChecklistProgress = {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
};

export type MobileListChecklistProgressProps = {
  readonly labelTextId: ParseKeys;
  readonly progressLabel: string;
  readonly testId: string;
  readonly progress: MobileListChecklistProgress;
};
