// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MentionPicker as MentionPickerView } from "@offgrid/ui";
import { mentionPickerLabels, mentionPickerTestIds } from "./constants.js";
import { toMentionPickerViewModel } from "../../../../../../mentions/to-mention-picker-view-model.js";
import type { MentionPickerProps } from "./types.js";

export const MentionPicker = ({
  view,
  listId,
  labelId,
  activeIndex,
  placement,
  bottomOffset,
  onPick,
}: MentionPickerProps) => (
  <MentionPickerView
    labels={mentionPickerLabels}
    testIds={mentionPickerTestIds}
    view={toMentionPickerViewModel(view)}
    listId={listId}
    labelId={labelId}
    activeIndex={activeIndex}
    placement={placement}
    bottomOffset={bottomOffset}
    onPick={onPick}
  />
);
