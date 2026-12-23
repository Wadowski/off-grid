// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const calendarSidebarStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[3],
  boxSizing: "border-box",
  minWidth: 0,
  minHeight: 0,
  overflowY: "auto",
  padding: `${tokens.space[4]} ${tokens.space[3]}`,
  borderRight: `1px solid ${cssVar("color-line")}`,
  color: cssVar("color-fg"),
};

export const calendarSidebarSlotStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const manageCalendarsLinkStyle: CSSProperties = {
  justifySelf: "start",
  textDecoration: "none",
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  borderRadius: tokens.radius.md,
};
