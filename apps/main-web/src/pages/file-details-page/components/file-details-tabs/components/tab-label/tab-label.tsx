// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { tabCountStyle, tabLabelStyle } from "./styles.js";
import type { TabLabelProps } from "./types.js";

export const TabLabel = ({ textId, count, countTestId }: TabLabelProps) => (
  <span style={tabLabelStyle}>
    <Text variant="action" element="span" textId={textId} />
    {count === null ? null : (
      <Text
        variant="caption"
        element="span"
        value={String(count)}
        style={tabCountStyle}
        data-testid={countTestId}
      />
    )}
  </span>
);
