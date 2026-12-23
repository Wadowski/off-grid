// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { SuggestionPickerViewModel } from "@offgrid/ui";
import type { ReactNode } from "react";

export type ListItemSuggestionsProps = {
  readonly listType: ListType;
  readonly view: SuggestionPickerViewModel;
  readonly listId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly placement: "desktop" | "phone";
  readonly action?: ReactNode;
  readonly onPick: (index: number) => void;
};
