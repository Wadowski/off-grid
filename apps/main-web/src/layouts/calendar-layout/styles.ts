// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const DESKTOP_FRAME_HEIGHT = `calc(100vh - ${tokens.size.header} - ${tokens.space[4]} - ${tokens.space[6]})`;

const narrowLayoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  alignItems: "start",
  gap: tokens.space[6],
};

const desktopLayoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "14rem minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 1fr)",
  height: DESKTOP_FRAME_HEIGHT,
  minHeight: "36rem",
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  overflow: "hidden",
};

export const calendarLayoutStyle = (narrow: boolean): CSSProperties =>
  narrow ? narrowLayoutStyle : desktopLayoutStyle;

export const calendarLayoutContentStyle = (narrow: boolean): CSSProperties => ({
  minWidth: 0,
  ...(narrow ? {} : { minHeight: 0, overflow: "auto" }),
});
