// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientRowContentStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  width: "100%",
  minHeight: "2.75rem",
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  textAlign: "left",
};

export const ingredientRowTextStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  minWidth: 0,
  overflowWrap: "anywhere",
  color: cssVar("color-fg"),
};

export const ingredientRowNameStyle: CSSProperties = {
  fontSize: tokens.font.size["body-lg"],
  fontWeight: tokens.font.weight.semibold,
};

export const ingredientRowMetaStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontWeight: tokens.font.weight.regular,
};

export const ingredientRowTagsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: tokens.space[1],
  maxWidth: "45%",
};
