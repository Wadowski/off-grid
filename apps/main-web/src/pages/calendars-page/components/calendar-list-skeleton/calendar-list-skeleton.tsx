// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { calendarListStyle } from "../../styles.js";
import { CALENDAR_LIST_SKELETON_ROWS } from "./constants.js";
import { calendarRowSkeletonStyle, calendarRowSkeletonTextStyle } from "./styles.js";

export const CalendarListSkeleton = () => (
  <SkeletonGroup testId="calendars-skeleton">
    <div style={calendarListStyle}>
      {CALENDAR_LIST_SKELETON_ROWS.map((row) => (
        <div key={row} style={calendarRowSkeletonStyle}>
          <Skeleton variant="circle" width="0.75rem" height="0.75rem" />
          <div style={calendarRowSkeletonTextStyle}>
            <Skeleton variant="line" width="45%" height="1rem" />
            <Skeleton variant="line" width="25%" height="0.75rem" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
