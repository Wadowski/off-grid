// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const calendarManagementStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "22rem minmax(0, 1fr)",
  alignItems: "stretch",
  minHeight: "36rem",
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
};

export const calendarManagementListStyle: CSSProperties = {
  minWidth: 0,
  padding: tokens.space[4],
  borderRight: `1px solid ${cssVar("color-line")}`,
};

export const calendarManagementEditorStyle: CSSProperties = {
  minWidth: 0,
  padding: tokens.space[5],
};
