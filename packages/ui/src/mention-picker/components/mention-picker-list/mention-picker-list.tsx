// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { OptionList } from "../../../option-list/option-list.js";
import { Text } from "../../../text/text.js";
import { toOptionItems } from "./to-option-items.js";
import type { MentionPickerListProps } from "./types.js";

export const MentionPickerList = ({
  labels,
  testId,
  view,
  listId,
  labelId,
  activeIndex,
  placement,
  onPick,
}: MentionPickerListProps) => {
  if (view.kind === "loading") {
    return <Text variant="caption" textId={labels.loading} />;
  }
  if (view.kind === "noOne") {
    return <Text variant="caption" textId={labels.noOne} />;
  }
  if (view.kind === "closed") {
    return null;
  }
  return (
    <OptionList
      id={listId}
      labelledBy={labelId}
      items={toOptionItems({ items: view.items, ambiguousTextId: labels.ambiguous })}
      highlightedIndex={activeIndex}
      density={placement === "phone" ? "comfortable" : "compact"}
      onSelect={onPick}
      testId={testId}
    />
  );
};
