// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FilterChip, MaterialIcon, Text } from "@offgrid/ui";
import { choiceChipLabelStyle, choiceChipsStyle } from "./styles.js";
import type { ChoiceChipsProps } from "./types.js";

export const ChoiceChips = ({ choices, selected, onToggle }: ChoiceChipsProps) => (
  <div style={choiceChipsStyle}>
    {choices.map((choice) => {
      const isSelected = selected.includes(choice.code);
      return (
        <FilterChip
          key={choice.code}
          selected={isSelected}
          onToggle={() => onToggle(choice.code)}
          data-testid={`filter-chip-${choice.code}`}
          label={
            <span style={choiceChipLabelStyle}>
              {isSelected ? <MaterialIcon name="check" size="14px" color="currentColor" /> : null}
              <Text variant="label" element="span" value={choice.label} />
            </span>
          }
        />
      );
    })}
  </div>
);
