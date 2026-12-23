// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type OptionListDensity = "comfortable" | "compact";

export type OptionListItem = {
  readonly key: string;
  readonly label: string;
  readonly leading?: ReactNode;
  readonly description?: ReactNode;
  readonly labelContent?: ReactNode;
  readonly trailing?: ReactNode;
};

export type OptionListProps = {
  readonly id: string;
  readonly labelledBy: string;
  readonly items: readonly OptionListItem[];
  readonly highlightedIndex: number;
  readonly density?: OptionListDensity;
  readonly onSelect: (index: number) => void;
  readonly testId?: string;
};

export type OptionListRowProps = {
  readonly optionId: string;
  readonly item: OptionListItem;
  readonly selected: boolean;
  readonly density: OptionListDensity;
  readonly onSelect: () => void;
};
