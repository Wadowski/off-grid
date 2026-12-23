// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientRowStyle: CSSProperties = {
  height: "3rem",
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
  cursor: "pointer",
};

export const ingredientCellStyle: CSSProperties = {
  padding: `${tokens.space[1]} ${tokens.space[8]}`,
  textAlign: "left",
};

export const ingredientMutedCellStyle: CSSProperties = {
  ...ingredientCellStyle,
  color: cssVar("color-muted"),
};

export const ingredientTagsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[1],
};

export const ingredientNameCellStyle: CSSProperties = {
  ...ingredientCellStyle,
  paddingLeft: tokens.space[1],
};

export const ingredientNameStyle: CSSProperties = {
  fontWeight: tokens.font.weight.semibold,
};
