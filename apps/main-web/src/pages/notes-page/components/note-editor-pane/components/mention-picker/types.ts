// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerView } from "../../../../../../mentions/types.js";

export type MentionPickerPlacement = "desktop" | "phone";

export type MentionPickerProps = {
  readonly view: MentionPickerView;
  readonly listId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly placement: MentionPickerPlacement;
  readonly bottomOffset: string;
  readonly onPick: (index: number) => void;
};
