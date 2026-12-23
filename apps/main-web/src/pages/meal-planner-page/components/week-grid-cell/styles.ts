// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const cellStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  padding: tokens.space[2],
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
  borderLeft: `1px solid ${cssVar("color-surface-2")}`,
  minWidth: 0,
};

export const todayCellStyle: CSSProperties = {
  ...cellStyle,
  background: `color-mix(in srgb, ${cssVar("color-accent-soft")} 28%, transparent)`,
};

export const cellListStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  margin: 0,
  padding: 0,
};

export const cellContentStyle: CSSProperties = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
};

export const cellAddStyle: CSSProperties = {
  flex: 1,
  display: "grid",
  minHeight: "1.75rem",
};
