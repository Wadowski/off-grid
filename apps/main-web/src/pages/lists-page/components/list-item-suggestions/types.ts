// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { SuggestionPickerProps } from "@offgrid/ui";

export type ListItemSuggestionsProps = Pick<
  SuggestionPickerProps,
  "view" | "listboxId" | "labelId" | "activeIndex" | "placement" | "action" | "onPick"
> & {
  readonly listType: ListType;
};
