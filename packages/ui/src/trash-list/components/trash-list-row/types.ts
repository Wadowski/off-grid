// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type TrashListRowLabels = {
  readonly untitled: ParseKeys;
  readonly deletedOn: ParseKeys;
  readonly restore: ParseKeys;
  readonly deleteForGood?: ParseKeys;
};

export type TrashListRowTestIds = {
  readonly row: string;
  readonly restore: string;
  readonly purge?: string;
};

export type TrashListRowProps = {
  readonly labels: TrashListRowLabels;
  readonly testIds: TrashListRowTestIds;
  readonly title: string;
  readonly deletedLabel: string;
  readonly icon?: string;
  readonly busy: boolean;
  readonly onRestore: () => void;
  readonly onPurge?: () => void;
};
