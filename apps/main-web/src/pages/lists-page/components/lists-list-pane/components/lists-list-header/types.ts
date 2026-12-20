// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListsSortValue } from "../../../../../../lists/types.js";

export type ListsListHeaderProps = {
  readonly filterValue: string;
  readonly onFilterChange: (value: string) => void;
  readonly sort: ListsSortValue;
  readonly onSortChange: (value: ListsSortValue) => void;
  readonly sortDisabled: boolean;
  readonly count: number | null;
  readonly countKind: "items" | "results";
};
