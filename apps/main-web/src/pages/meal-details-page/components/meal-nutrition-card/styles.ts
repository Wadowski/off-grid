// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const macroGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: tokens.space[2],
  listStyle: "none",
  padding: 0,
  margin: 0,
};

export const macroTileStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  padding: `${tokens.space[7]} ${tokens.space[8]}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
};

export const nutrientMutedStyle: CSSProperties = {
  color: cssVar("color-muted"),
};

export const microListStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
};

export const microRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minHeight: "2rem",
};

export const microAmountStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "baseline",
  gap: tokens.space[2],
};

export const mealTagListStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
};
