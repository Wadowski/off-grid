// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { mentionChipStyle } from "./styles.js";
import type { MentionChipProps } from "./types.js";

export const MentionChip = ({ name }: MentionChipProps) => (
  <span style={mentionChipStyle} data-testid="mention-chip">
    <Tag tone="accent">
      <Text variant="label" element="span" value={`@${name}`} />
    </Tag>
  </span>
);
