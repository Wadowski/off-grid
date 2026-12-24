// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { calendarTintBackground } from "../../../../../../calendars/calendar-accents.js";

export const monthEventChipWrapperStyle: CSSProperties = {
  display: "block",
  width: "100%",
  minWidth: 0,
};

export const monthEventChipStyle = (color: string): CSSProperties => ({
  display: "block",
  maxWidth: "100%",
  minWidth: 0,
  padding: `2px ${tokens.space[1]}`,
  borderLeft: `4px solid ${color}`,
  borderRadius: cssVar("radius-md"),
  background: calendarTintBackground(color),
  color: cssVar("color-fg"),
  fontFamily: cssVar("font-family-base"),
  fontSize: cssVar("font-size-label-sm"),
  lineHeight: cssVar("line-height-label-sm"),
  fontWeight: cssVar("font-weight-medium"),
  textAlign: "left",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const monthEventChipButtonStyle: CSSProperties = {
  display: "block",
  width: "100%",
  maxWidth: "100%",
  minWidth: 0,
  padding: 0,
  border: 0,
  background: "none",
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
};

export const monthEventChipTitleStyle: CSSProperties = {
  fontSize: "inherit",
  lineHeight: "inherit",
  letterSpacing: "inherit",
  fontWeight: "inherit",
  color: "inherit",
};

export const monthEventChipTimeStyle: CSSProperties = {
  ...monthEventChipTitleStyle,
  marginRight: tokens.space[1],
  fontVariantNumeric: "tabular-nums",
  color: cssVar("color-muted"),
};
