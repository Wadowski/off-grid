// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { OptionList, Text } from "@offgrid/ui";
import { toOptionItems } from "./to-option-items.js";
import type { MentionPickerListProps } from "./types.js";

export const MentionPickerList = ({
  view,
  listId,
  labelId,
  activeIndex,
  placement,
  onPick,
}: MentionPickerListProps) => {
  if (view.kind === "loading") {
    return <Text variant="caption" textId="notes.editor.mentions.loading" />;
  }
  if (view.kind === "noOne") {
    return <Text variant="caption" textId="notes.editor.mentions.noOne" />;
  }
  if (view.kind === "closed") {
    return null;
  }
  return (
    <OptionList
      id={listId}
      labelledBy={labelId}
      items={toOptionItems(view)}
      highlightedIndex={activeIndex}
      density={placement === "phone" ? "comfortable" : "compact"}
      onSelect={onPick}
      testId="mention-picker-list"
    />
  );
};
