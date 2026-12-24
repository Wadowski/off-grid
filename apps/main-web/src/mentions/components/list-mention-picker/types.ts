// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerAnchor, MentionPickerPlacement } from "@offgrid/ui";
import type { MentionPickerView } from "../../types.js";

export type ListMentionPickerProps = {
  readonly view: MentionPickerView;
  readonly listId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly anchor: Exclude<MentionPickerAnchor, "editor">;
  readonly placement: MentionPickerPlacement;
  readonly onPick: (index: number) => void;
};
