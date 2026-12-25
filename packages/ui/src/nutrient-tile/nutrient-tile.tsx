// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { nutrientTileStyle, nutrientTileTextStyle, nutrientTileValueStyle } from "./styles.js";
import type { NutrientTileProps } from "./types.js";

export const NutrientTile = ({ label, value, details = [], testId }: NutrientTileProps) => (
  <div style={nutrientTileStyle} data-testid={testId}>
    <span style={nutrientTileTextStyle}>{label}</span>
    <span style={nutrientTileValueStyle}>{value}</span>
    {details.map((detail) => (
      <span key={detail.id} style={nutrientTileTextStyle}>
        {detail.content}
      </span>
    ))}
  </div>
);
