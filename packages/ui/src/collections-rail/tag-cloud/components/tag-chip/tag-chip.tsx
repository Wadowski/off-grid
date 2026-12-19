// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CountPill } from "../../../../count-pill/count-pill.js";
import { Tag } from "../../../../tag/tag.js";
import { Text } from "../../../../text/text.js";
import { tagCloudChipLinkStyle } from "../../styles.js";
import type { TagChipProps } from "../../types.js";

export const TagChip = ({ entry, testId, renderLink }: TagChipProps) =>
  renderLink(entry.to, {
    style: tagCloudChipLinkStyle,
    "aria-current": entry.active ? "true" : undefined,
    "data-testid": testId,
    children: (
      <>
        <Tag tone={entry.active ? "accent" : "neutral"}>
          <Text variant="caption" element="span" value={`#${entry.tag}`} />
        </Tag>
        <CountPill count={entry.count} />
      </>
    ),
  });
