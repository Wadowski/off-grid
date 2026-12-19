// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { OptionListItem } from "../../../option-list/types.js";
import { Avatar } from "../../../avatar/avatar.js";
import { initialsOf } from "../../../initials/initials-of.js";
import { Text } from "../../../text/text.js";
import type { MentionPickerOptionsProps } from "./types.js";

export const toOptionItems = ({
  items,
  ambiguousTextId,
}: MentionPickerOptionsProps): OptionListItem[] =>
  items.map((item) => ({
    key: item.key,
    label: item.label,
    leading: <Avatar initials={initialsOf(item.label)} size="2rem" />,
    description: item.ambiguous ? <Text variant="caption" textId={ambiguousTextId} /> : undefined,
  }));
