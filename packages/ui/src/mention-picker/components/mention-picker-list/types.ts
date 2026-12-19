// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  MentionPickerLabels,
  MentionPickerPlacement,
  MentionPickerItem,
  MentionPickerViewModel,
} from "../../types.js";

export type MentionPickerListProps = {
  readonly labels: MentionPickerLabels;
  readonly testId: string;
  readonly view: MentionPickerViewModel;
  readonly listId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly placement: MentionPickerPlacement;
  readonly onPick: (index: number) => void;
};

export type MentionPickerOptionsProps = {
  readonly items: readonly MentionPickerItem[];
  readonly ambiguousTextId: MentionPickerLabels["ambiguous"];
};
