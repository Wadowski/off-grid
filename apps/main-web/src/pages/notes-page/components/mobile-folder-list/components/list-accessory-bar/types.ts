// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListAccessoryBarProps = {
  readonly filtersActive: boolean;
  readonly count: number;
  readonly composable: boolean;
  readonly composing: boolean;
  readonly onOpenFilters: () => void;
  readonly onCompose: () => void;
};
