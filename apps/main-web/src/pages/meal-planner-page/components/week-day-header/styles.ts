// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const dayHeaderStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "2px",
  padding: `${tokens.space[7]} 0 ${tokens.space[2]}`,
  borderLeft: `1px solid ${cssVar("color-surface-2")}`,
};

export const weekdayStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontWeight: tokens.font.weight.semibold,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
};

export const todayWeekdayStyle: CSSProperties = {
  ...weekdayStyle,
  color: cssVar("color-primary"),
};

export const dayNumberStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "2rem",
  height: "2rem",
  borderRadius: cssVar("radius-full"),
  fontFamily: tokens.font.family.heading,
  fontSize: tokens.font.size["headline-sm"],
  fontWeight: tokens.font.weight.semibold,
};

export const todayNumberStyle: CSSProperties = {
  ...dayNumberStyle,
  background: cssVar("color-accent"),
  color: cssVar("color-accent-fg"),
};

export const dayTotalStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontFamily: tokens.font.family.mono,
};
