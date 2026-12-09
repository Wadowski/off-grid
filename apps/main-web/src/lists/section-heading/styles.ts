// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const sectionHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  padding: `0 ${tokens.space[1]}`,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

export const sectionHeadingMutedStyle: CSSProperties = {
  ...sectionHeadingStyle,
  color: cssVar("color-muted"),
};

export const sectionHeadingAccentStyle: CSSProperties = {
  ...sectionHeadingStyle,
  color: cssVar("color-accent"),
};

export const sectionHeadingLeadStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};
