// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, Text, type OptionListItem } from "@offgrid/ui";
import { initialsOf } from "../../../../../../../../session/initials-of.js";
import type { MentionPickerView } from "../../../../../../../../notes/types.js";

export const toOptionItems = (
  view: Extract<MentionPickerView, { kind: "list" }>,
): OptionListItem[] =>
  view.items.map((item) => ({
    key: item.person.userId,
    label: item.person.displayName,
    leading: <Avatar initials={initialsOf(item.person.displayName)} size="2rem" />,
    description: item.sharesName ? (
      <Text variant="caption" textId="notes.editor.mentions.ambiguous" />
    ) : undefined,
  }));
