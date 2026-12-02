// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { desktopMonthScrollStyle } from "../month-grid-desktop/styles.js";

export const monthSelectedListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  paddingBlockStart: tokens.space[3],
};

export const desktopMonthSkeletonScrollStyle: CSSProperties = {
  ...desktopMonthScrollStyle,
  overflowY: "hidden",
};
