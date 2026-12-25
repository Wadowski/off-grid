// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealsHeadingStyle: CSSProperties = {
  margin: 0,
};

export const mealsListStyle: CSSProperties = {
  margin: 0,
  padding: 0,
  listStyle: "none",
};

export const mealRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[8],
  minHeight: "2.5rem",
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
};

export const mealTypeStyle = (wide: boolean): CSSProperties => ({
  width: wide ? "4.5rem" : "4rem",
  flexShrink: 0,
  color: cssVar("color-muted"),
});

export const mealTitleStyle: CSSProperties = {
  color: cssVar("color-primary"),
  textDecoration: "none",
  flex: 1,
  minWidth: 0,
  fontWeight: tokens.font.weight.medium,
};

export const mealServingsStyle: CSSProperties = {
  color: cssVar("color-muted"),
  whiteSpace: "nowrap",
};

export const mealEnergyStyle: CSSProperties = {
  minWidth: "4rem",
  textAlign: "end",
  whiteSpace: "nowrap",
  fontFamily: tokens.font.family.mono,
  fontSize: tokens.font.size["mono-code"],
};
