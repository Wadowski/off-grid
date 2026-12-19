// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListFiltersSheetLabels = {
  readonly title: ParseKeys;
  readonly openTodosOnly: ParseKeys;
  readonly reset: ParseKeys;
  readonly apply: ParseKeys;
};

export type MobileListFiltersSheetTestIds = {
  readonly sheet: string;
  readonly openTodos: string;
  readonly reset: string;
  readonly apply: string;
};

export type MobileListFiltersSheetProps = {
  readonly labels: MobileListFiltersSheetLabels;
  readonly testIds: MobileListFiltersSheetTestIds;
  readonly initialOpenTodosOnly: boolean;
  readonly onApply: (openTodosOnly: boolean) => void;
  readonly onClose: () => void;
};
