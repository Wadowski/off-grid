// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerView } from "../../../../../../../../notes/types.js";
import type { MentionPickerPlacement } from "../../types.js";

export type MentionPickerListProps = {
  readonly view: MentionPickerView;
  readonly listId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly placement: MentionPickerPlacement;
  readonly onPick: (index: number) => void;
};
