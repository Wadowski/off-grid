// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FilterChip } from "../filter-chip/filter-chip.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { choiceChipLabelStyle, choiceChipsStyle } from "./styles.js";
import type { ChoiceChipsProps } from "./types.js";

export const ChoiceChips = ({
  choices,
  selected,
  onToggle,
  testIdPrefix = "filter-chip",
}: ChoiceChipsProps) => (
  <div style={choiceChipsStyle}>
    {choices.map((choice) => {
      const isSelected = selected.includes(choice.code);
      return (
        <FilterChip
          key={choice.code}
          selected={isSelected}
          onToggle={() => onToggle(choice.code)}
          data-testid={`${testIdPrefix}-${choice.code}`}
          label={
            <span style={choiceChipLabelStyle}>
              {isSelected ? <MaterialIcon name="check" size="14px" color="currentColor" /> : null}
              {choice.textId === undefined ? (
                <Text variant="label" element="span" value={choice.label} />
              ) : (
                <Text
                  variant="label"
                  element="span"
                  textId={choice.textId}
                  {...(choice.values === undefined ? {} : { values: choice.values })}
                />
              )}
            </span>
          }
        />
      );
    })}
  </div>
);
