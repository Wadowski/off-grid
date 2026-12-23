// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const pickerStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[3],
};

export const mealListStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  maxHeight: "12rem",
  overflowY: "auto",
  padding: tokens.space[1],
  margin: `0 calc(-1 * ${tokens.space[1]})`,
};

export const mealRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const mealTitleStyle: CSSProperties = {
  fontWeight: tokens.font.weight.medium,
  overflowWrap: "anywhere",
};

export const mealDetailsStyle: CSSProperties = {
  display: "inline-flex",
  gap: tokens.space[1],
  whiteSpace: "nowrap",
  color: cssVar("color-muted"),
};

export const mealMessageStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[2],
};
