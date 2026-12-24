// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const trackStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  padding: "3px",
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-2"),
};

export const optionLabelStyle: CSSProperties = {
  fontFamily: tokens.font.family.base,
  fontSize: tokens.font.size["body-md"],
  lineHeight: tokens.font.lineHeight["body-md"],
  letterSpacing: tokens.font.letterSpacing["body-md"],
  fontWeight: tokens.font.weight.medium,
  color: "inherit",
  whiteSpace: "nowrap",
};
