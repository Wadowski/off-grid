// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { WEEK_SKELETON_BLOCKS, WEEK_SKELETON_DAYS } from "./constants.js";
import { weekBlockStyle, weekBodyStyle, weekHeadCellStyle, weekSkeletonStyle } from "./styles.js";
import type { WeekGridSkeletonProps } from "./types.js";

export const WeekGridSkeleton = ({ narrow }: WeekGridSkeletonProps) => (
  <SkeletonGroup testId="calendar-week-skeleton">
    <div style={weekSkeletonStyle(narrow)}>
      <div />
      {WEEK_SKELETON_DAYS.map((day) => (
        <div key={day} style={weekHeadCellStyle}>
          <Skeleton variant="line" width="2rem" height="0.625rem" />
          <Skeleton variant="circle" width="1.5rem" height="1.5rem" />
        </div>
      ))}
      <div style={weekBodyStyle(narrow)}>
        {WEEK_SKELETON_BLOCKS.map((block) => (
          <div
            key={`${block.column}-${block.startHour}`}
            style={weekBlockStyle(block.column, block.startHour, block.durationHours, narrow)}
          >
            <Skeleton variant="block" width="100%" height="100%" />
          </div>
        ))}
      </div>
    </div>
  </SkeletonGroup>
);
