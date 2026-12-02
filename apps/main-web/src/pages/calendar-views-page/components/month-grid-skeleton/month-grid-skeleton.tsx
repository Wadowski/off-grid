// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  MONTH_SKELETON_COLUMNS,
  MONTH_SKELETON_ROWS,
  MONTH_SKELETON_SELECTED_ROWS,
} from "./constants.js";
import { monthCellStyle, monthSelectedListStyle, monthSkeletonStyle } from "./styles.js";
import type { MonthGridSkeletonProps } from "./types.js";

export const MonthGridSkeleton = ({ phone }: MonthGridSkeletonProps) => (
  <SkeletonGroup testId="calendar-month-skeleton">
    <div style={monthSkeletonStyle}>
      {MONTH_SKELETON_ROWS.map((row) =>
        MONTH_SKELETON_COLUMNS.map((column) => (
          <div key={`${row}-${column}`} style={monthCellStyle(phone)}>
            <Skeleton variant="line" width={phone ? "1rem" : "40%"} height="0.625rem" />
            {phone ? (
              <Skeleton variant="circle" width="0.375rem" height="0.375rem" />
            ) : (
              <Skeleton variant="line" width="80%" height="0.5rem" />
            )}
          </div>
        )),
      )}
    </div>
    {phone && (
      <div style={monthSelectedListStyle}>
        {MONTH_SKELETON_SELECTED_ROWS.map((row) => (
          <Skeleton key={row} variant="line" width="100%" height="2.5rem" />
        ))}
      </div>
    )}
  </SkeletonGroup>
);
