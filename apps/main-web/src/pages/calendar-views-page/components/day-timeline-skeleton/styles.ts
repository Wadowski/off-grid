// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import {
  HOUR_HEIGHT_PX,
  TIMELINE_GUTTER,
  TIMELINE_TOP_OFFSET_PX,
} from "../day-timeline/constants.js";
import { timelineFillScrollStyle, timelinePhoneScrollStyle } from "../day-timeline/styles.js";

export const dayTimelineScrollStyle = (desktop: boolean): CSSProperties => ({
  ...(desktop ? timelineFillScrollStyle : timelinePhoneScrollStyle),
  overflow: "hidden",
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
