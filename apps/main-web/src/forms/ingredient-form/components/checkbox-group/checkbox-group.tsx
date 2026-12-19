// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox, Text } from "@offgrid/ui";
import { useId } from "react";
import type { CheckboxGroupProps } from "./types.js";
import { checkboxGroupStyle, checkboxListStyle } from "./styles.js";

export const CheckboxGroup = ({
  headingTextId,
  items,
  selectedCodes,
  onToggle,
  testIdPrefix,
}: CheckboxGroupProps) => {
  const headingId = useId();
  return (
    <div role="group" aria-labelledby={headingId} style={checkboxGroupStyle}>
      <div id={headingId}>
        <Text variant="subheading" textId={headingTextId} />
      </div>
      <div style={checkboxListStyle}>
        {items.map((item) => (
          <Checkbox
            key={item.code}
            data-testid={`${testIdPrefix}-${item.code}`}
            checked={selectedCodes.includes(item.code)}
            onChange={() => onToggle(item.code)}
            label={<Text variant="body" value={item.name} />}
          />
        ))}
      </div>
    </div>
  );
};
