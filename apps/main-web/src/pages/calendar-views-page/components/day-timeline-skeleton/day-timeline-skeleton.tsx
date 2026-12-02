// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { DAY_SKELETON_BLOCKS, DAY_SKELETON_HOURS } from "./constants.js";
import { dayBlockStyle, dayHourLabelStyle, dayTimelineSkeletonStyle } from "./styles.js";
import type { DayTimelineSkeletonProps } from "./types.js";

export const DayTimelineSkeleton = ({ desktop }: DayTimelineSkeletonProps) => (
  <SkeletonGroup testId="calendar-day-skeleton">
    <div style={dayTimelineSkeletonStyle(desktop)}>
      {DAY_SKELETON_HOURS.map((hour) => (
        <div key={hour} style={dayHourLabelStyle(hour)}>
          <Skeleton variant="line" width="2rem" height="0.625rem" />
        </div>
      ))}
      {DAY_SKELETON_BLOCKS.map((block) => (
        <div key={block.startHour} style={dayBlockStyle(block.startHour, block.durationHours)}>
          <Skeleton variant="line" width="55%" height="0.875rem" />
          <Skeleton variant="line" width="30%" height="0.625rem" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
