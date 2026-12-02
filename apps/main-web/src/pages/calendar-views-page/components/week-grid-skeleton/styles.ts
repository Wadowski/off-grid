// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { DESKTOP_WEEK_SIZE, PHONE_WEEK_SIZE } from "../week-grid/constants.js";
import { WEEK_SKELETON_HOURS } from "./constants.js";

const weekSkeletonSize = (narrow: boolean) => (narrow ? PHONE_WEEK_SIZE : DESKTOP_WEEK_SIZE);

export const weekSkeletonStyle = (narrow: boolean): CSSProperties => {
  const size = weekSkeletonSize(narrow);
  return {
    display: "grid",
    gridTemplateColumns: `${size.gutter} repeat(7, minmax(0, 1fr))`,
    gap: tokens.space[1],
    width: "100%",
  };
};

export const weekHeadCellStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[1],
  paddingBlock: tokens.space[1],
};

export const weekBodyStyle = (narrow: boolean): CSSProperties => ({
  position: "relative",
  gridColumn: "1 / -1",
  height: weekSkeletonSize(narrow).hourPx * WEEK_SKELETON_HOURS.length,
});

export const weekBlockStyle = (
  column: number,
  startHour: number,
  durationHours: number,
  narrow: boolean,
): CSSProperties => {
  const size = weekSkeletonSize(narrow);
  return {
    position: "absolute",
    left: `calc(${size.gutter} + ${column} * ((100% - ${size.gutter}) / 7) + ${tokens.space[1]})`,
    width: `calc((100% - ${size.gutter}) / 7 - ${tokens.space[2]})`,
    top: startHour * size.hourPx,
    height: `calc(${durationHours * size.hourPx}px - ${tokens.space[1]})`,
  };
};
