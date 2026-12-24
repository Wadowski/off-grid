// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

export type NoteSummaryCardTestIds = {
  readonly card: string;
  readonly label: string;
  readonly time: string;
  readonly title: string;
  readonly excerpt: string;
  readonly progress: string;
  readonly tags: string;
  readonly shared: string;
};

export type NoteSummaryCardProps = {
  readonly testIds: NoteSummaryCardTestIds;
  readonly to: string;
  readonly selected: boolean;
  readonly label: string | null;
  readonly timeLabel: string;
  readonly title: string;
  readonly untitled: boolean;
  readonly excerpt: string;
  readonly pinned: boolean;
  readonly progress: { readonly done: number; readonly total: number } | null;
  readonly progressTextId?: ParseKeys;
  readonly tags: readonly string[];
  readonly shared: boolean;
  readonly actions: ReactNode;
};
