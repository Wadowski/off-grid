// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FilterChip } from "../../../filter-chip/filter-chip.js";
import { Text } from "../../../text/text.js";
import { mobileListTagPillsStyle } from "./styles.js";
import type { MobileListTagPillsProps } from "./types.js";

export const MobileListTagPills = ({
  testId,
  pillTestIdPrefix,
  tags,
  selectedTags,
  onToggle,
}: MobileListTagPillsProps) => (
  <div style={mobileListTagPillsStyle} data-testid={testId}>
    {tags.map((item) => (
      <FilterChip
        key={item.tag}
        label={<Text variant="label" value={`#${item.tag}`} />}
        count={item.count}
        selected={selectedTags.includes(item.tag)}
        onToggle={() => onToggle(item.tag)}
        data-testid={`${pillTestIdPrefix}-${item.tag}`}
      />
    ))}
  </div>
);
