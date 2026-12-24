// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TrashListRowLabels, TrashListRowTestIds } from "../trash-list-row/types.js";

export type TrashListItem = {
  readonly id: string;
  readonly title: string;
  readonly deletedLabel: string;
};

export type TrashListBodyProps = {
  readonly labels: TrashListRowLabels;
  readonly testIds: TrashListRowTestIds;
  readonly items: readonly TrashListItem[];
  readonly icon?: string;
  readonly busy: boolean;
  readonly onRestore: (id: string) => void;
  readonly onPurge?: (id: string) => void;
};
