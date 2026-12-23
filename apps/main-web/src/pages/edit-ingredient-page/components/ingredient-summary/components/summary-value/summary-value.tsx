// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { summaryDescriptionStyle, summaryTermStyle, summaryValueStyle } from "./styles.js";
import type { SummaryValueProps } from "./types.js";

export const SummaryValue = ({ labelTextId, label, children }: SummaryValueProps) => (
  <div style={summaryValueStyle}>
    <dt style={summaryTermStyle}>
      {labelTextId === undefined ? (
        <Text variant="label" value={label ?? ""} />
      ) : (
        <Text variant="label" textId={labelTextId} />
      )}
    </dt>
    <dd style={summaryDescriptionStyle}>{children}</dd>
  </div>
);
