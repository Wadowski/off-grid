// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const stripStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
  gap: "2px",
};

export const stripDayStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "2px",
  minHeight: "3rem",
  color: cssVar("color-fg"),
};

export const selectedStripDayStyle: CSSProperties = {
  ...stripDayStyle,
  color: cssVar("color-accent-fg"),
};

export const stripWeekdayStyle: CSSProperties = {
  textTransform: "uppercase",
  fontWeight: tokens.font.weight.regular,
};

export const stripNumberStyle: CSSProperties = {
  fontFamily: tokens.font.family.heading,
  fontSize: tokens.font.size["headline-sm"],
  lineHeight: tokens.font.lineHeight["body-md"],
  fontWeight: tokens.font.weight.semibold,
};

export const todayStripNumberStyle: CSSProperties = {
  ...stripNumberStyle,
  color: cssVar("color-primary"),
};

export const stripDotStyle: CSSProperties = {
  width: "0.25rem",
  height: "0.25rem",
  borderRadius: cssVar("radius-full"),
  background: "currentColor",
};

export const noStripDotStyle: CSSProperties = {
  ...stripDotStyle,
  background: "transparent",
};
