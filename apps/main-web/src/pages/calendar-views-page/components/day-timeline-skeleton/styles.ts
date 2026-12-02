// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { DAY_SKELETON_HOURS } from "./constants.js";
import {
  HOUR_HEIGHT_PX,
  TIMELINE_GUTTER,
  TIMELINE_TOP_OFFSET_PX,
} from "../day-timeline/constants.js";

export const dayTimelineSkeletonStyle = (desktop: boolean): CSSProperties => ({
  position: "relative",
  width: "100%",
  height: HOUR_HEIGHT_PX * DAY_SKELETON_HOURS.length + TIMELINE_TOP_OFFSET_PX,
  paddingInline: desktop ? tokens.space[4] : tokens.space[3],
  boxSizing: "border-box",
});

export const dayHourLabelStyle = (hour: number): CSSProperties => ({
  position: "absolute",
  left: 0,
  top: hour * HOUR_HEIGHT_PX + TIMELINE_TOP_OFFSET_PX,
  width: TIMELINE_GUTTER,
});

export const dayBlockStyle = (startHour: number, durationHours: number): CSSProperties => ({
  position: "absolute",
  left: TIMELINE_GUTTER,
  right: 0,
  top: startHour * HOUR_HEIGHT_PX + TIMELINE_TOP_OFFSET_PX,
  height: `calc(${durationHours * HOUR_HEIGHT_PX}px - ${tokens.space[1]})`,
  display: "grid",
  alignContent: "start",
  gap: tokens.space[1],
  padding: tokens.space[2],
  boxSizing: "border-box",
});
