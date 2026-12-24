// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MentionPicker } from "@offgrid/ui";
import { toMentionPickerViewModel } from "../../to-mention-picker-view-model.js";
import { LIST_MENTION_PICKER_LABELS, LIST_MENTION_PICKER_TEST_IDS } from "./constants.js";
import type { ListMentionPickerProps } from "./types.js";

export const ListMentionPicker = ({ view, ...props }: ListMentionPickerProps) => (
  <MentionPicker
    labels={LIST_MENTION_PICKER_LABELS}
    testIds={LIST_MENTION_PICKER_TEST_IDS}
    view={toMentionPickerViewModel(view)}
    {...props}
  />
);
