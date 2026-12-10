// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, OptionList, Text, type OptionListItem } from "@offgrid/ui";
import { initialsOf } from "../../../../../../../../session/initials-of.js";
import type { MentionPickerView } from "../../../../../../../../notes/types.js";
import type { MentionPickerListProps } from "./types.js";

const toOptionItems = (view: Extract<MentionPickerView, { kind: "list" }>): OptionListItem[] =>
  view.items.map((item) => ({
    key: item.person.userId,
    label: item.person.displayName,
    leading: <Avatar initials={initialsOf(item.person.displayName)} size="2rem" />,
    description: item.sharesName ? (
      <Text variant="caption" textId="notes.editor.mentions.ambiguous" />
    ) : undefined,
  }));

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
