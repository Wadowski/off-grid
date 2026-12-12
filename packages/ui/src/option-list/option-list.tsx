// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { optionElementId } from "./option-element-id.js";
import { OptionListRow } from "./components/option-list-row/option-list-row.js";
import { optionListStyle } from "./styles.js";
import type { OptionListProps } from "./types.js";

export const OptionList = ({
  id,
  labelledBy,
  items,
  highlightedIndex,
  density = "comfortable",
  onSelect,
  testId,
}: OptionListProps) => (
  <div
    id={id}
    role="listbox"
    aria-labelledby={labelledBy}
    style={optionListStyle}
    data-testid={testId}
  >
    {items.map((item, index) => (
      <OptionListRow
        key={item.key}
        optionId={optionElementId(id, index)}
        item={item}
        selected={index === highlightedIndex}
        density={density}
        onSelect={() => onSelect(index)}
      />
    ))}
  </div>
);
