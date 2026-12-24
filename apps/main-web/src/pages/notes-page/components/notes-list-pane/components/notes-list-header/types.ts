// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { NotesListSortValue } from "../../../../../../notes/types.js";

export type NotesListHeaderProps = {
  readonly title: ReactNode;
  readonly action: ReactNode;
  readonly filterValue: string;
  readonly onFilterChange: (value: string) => void;
  readonly sort: NotesListSortValue;
  readonly onSortChange: (value: NotesListSortValue) => void;
  readonly sortDisabled: boolean;
  readonly count: number | null;
  readonly countKind: "items" | "results";
};
