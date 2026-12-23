// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const arrowsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
};

export const spreadArrowsStyle: CSSProperties = {
  ...arrowsStyle,
  justifyContent: "space-between",
};

export const rangeStyle: CSSProperties = {
  fontFamily: tokens.font.family.heading,
  fontSize: tokens.font.size["headline-sm"],
  fontWeight: tokens.font.weight.semibold,
};
