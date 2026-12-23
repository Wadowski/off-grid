// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientTableFrameStyle: CSSProperties = {
  overflowX: "auto",
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  borderRadius: tokens.radius.lg,
};

export const ingredientTableStyle: CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
};

export const ingredientTableHeadingStyle: CSSProperties = {
  height: tokens.space[9],
  padding: `0 ${tokens.space[8]}`,
  textAlign: "left",
  color: cssVar("color-muted"),
};

export const ingredientTableNumericHeadingStyle: CSSProperties = {
  ...ingredientTableHeadingStyle,
  textAlign: "right",
  width: "4.5rem",
  fontFamily: tokens.font.family.mono,
};
