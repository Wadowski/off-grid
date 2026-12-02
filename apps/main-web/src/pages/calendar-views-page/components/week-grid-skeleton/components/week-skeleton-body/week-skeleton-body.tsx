// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { HOURS_PER_DAY } from "../../../day-timeline/constants.js";
import { weekBodyStyle } from "../../../week-grid/styles.js";
import { WEEK_SKELETON_BLOCKS } from "../../constants.js";
import { weekSkeletonBlockStyle } from "../../styles.js";
import type { WeekSkeletonBodyProps } from "./types.js";

export const WeekSkeletonBody = ({ gutter, hourPx }: WeekSkeletonBodyProps) => (
  <div style={weekBodyStyle(HOURS_PER_DAY * hourPx, gutter)}>
    {WEEK_SKELETON_BLOCKS.map((block) => (
      <div
        key={`${block.column}-${block.startHour}`}
        style={weekSkeletonBlockStyle(block.column, block.startHour, block.durationHours, hourPx)}
      >
        <Skeleton variant="block" width="100%" height="100%" />
      </div>
    ))}
  </div>
);
