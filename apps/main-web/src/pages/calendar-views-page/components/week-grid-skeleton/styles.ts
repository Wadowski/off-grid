// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const weekSkeletonOverflowStyle: CSSProperties = {
  overflowY: "hidden",
};

export const weekSkeletonBlockStyle = (
  column: number,
  startHour: number,
  durationHours: number,
  hourPx: number,
): CSSProperties => ({
  position: "absolute",
  gridColumn: `${column + 2} / ${column + 3}`,
  gridRow: "1",
  top: startHour * hourPx,
  height: `calc(${durationHours * hourPx}px - ${tokens.space[1]})`,
  left: tokens.space[1],
  right: tokens.space[2],
});
