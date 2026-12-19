// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListSortOption = {
  readonly id: string;
  readonly labelTextId: ParseKeys;
};

export type MobileListSortMenuLabels = {
  readonly sortLabel: ParseKeys;
};

export type MobileListSortMenuTestIds = {
  readonly trigger: string;
  readonly menu: string;
  readonly optionPrefix: string;
};

export type MobileListSortMenuProps = {
  readonly labels: MobileListSortMenuLabels;
  readonly testIds: MobileListSortMenuTestIds;
  readonly options: readonly MobileListSortOption[];
  readonly selectedId: string;
  readonly onSelect: (id: string) => void;
};
