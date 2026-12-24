// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const sheetStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[2]} ${tokens.space[4]}`,
};

export const optionStyle = (current: boolean, danger: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  width: "100%",
  minHeight: "2.75rem",
  padding: `${tokens.space[8]} 10px`,
  border: 0,
  borderRadius: tokens.radius.md,
  background: "transparent",
  color: danger ? cssVar("color-danger") : cssVar("color-fg"),
  fontFamily: tokens.font.family.base,
  fontSize: tokens.font.size["headline-sm"],
  lineHeight: tokens.font.lineHeight["headline-sm"],
  fontWeight: current ? tokens.font.weight.semibold : tokens.font.weight.regular,
  textAlign: "start",
  cursor: "pointer",
});
