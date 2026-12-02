// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { MONTH_DESKTOP_CELL_HEIGHT, MONTH_PHONE_CELL_HEIGHT } from "./constants.js";

export const monthSkeletonStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
  gap: tokens.space[1],
};

export const monthCellStyle = (phone: boolean): CSSProperties => ({
  display: "grid",
  alignContent: "start",
  justifyItems: phone ? "center" : "stretch",
  gap: tokens.space[1],
  minHeight: phone ? MONTH_PHONE_CELL_HEIGHT : MONTH_DESKTOP_CELL_HEIGHT,
  padding: tokens.space[1],
  boxSizing: "border-box",
});

export const monthSelectedListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  paddingBlockStart: tokens.space[3],
};
