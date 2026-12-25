// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const energyHeadingRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const energyHeadingStyle: CSSProperties = {
  margin: 0,
};

export const energyChipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
};

export const energyTotalRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  flexWrap: "wrap",
  gap: tokens.space[7],
};

export const energyTotalStyle: CSSProperties = {
  fontFamily: tokens.font.family.heading,
  fontSize: tokens.font.size["headline-xl"],
  lineHeight: tokens.font.lineHeight["headline-xl"],
  fontWeight: tokens.font.weight.semibold,
};

export const energyMutedStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
