// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { SelectOption } from "../../../select/types.js";

export type ListPaneHeaderLabels = {
  readonly filter: ParseKeys;
  readonly sort: ParseKeys;
  readonly itemCount: ParseKeys;
  readonly resultCount: ParseKeys;
};

export type ListPaneHeaderTestIds = {
  readonly filter: string;
  readonly sort: string;
  readonly count: string;
};

export type ListPaneCountKind = "items" | "results";

export type ListPaneHeading = {
  readonly title: ReactNode;
  readonly action: ReactNode;
};

export type ListPaneHeaderProps = {
  readonly heading?: ListPaneHeading;
  readonly labels: ListPaneHeaderLabels;
  readonly testIds: ListPaneHeaderTestIds;
  readonly filterPlaceholder: string;
  readonly filterValue: string;
  readonly onFilterChange: (value: string) => void;
  readonly sort: string;
  readonly sortOptions: readonly SelectOption[];
  readonly onSortChange: (value: string) => void;
  readonly sortDisabled: boolean;
  readonly count: number | null;
  readonly countKind: ListPaneCountKind;
};
