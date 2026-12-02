// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import {
  desktopMonthCardStyle,
  desktopMonthCellStyle,
  desktopMonthDaysGridStyle,
  desktopMonthWeekdayCellStyle,
  desktopMonthWeekdayRowStyle,
} from "../../../month-grid-desktop/styles.js";
import { MONTH_SKELETON_COLUMNS, MONTH_SKELETON_ROWS } from "../../constants.js";
import { desktopMonthSkeletonScrollStyle } from "../../styles.js";

export const DesktopMonthSkeleton = () => (
  <div style={desktopMonthCardStyle}>
    <div style={desktopMonthWeekdayRowStyle} aria-hidden="true">
      {MONTH_SKELETON_COLUMNS.map((column) => (
        <span key={column} style={desktopMonthWeekdayCellStyle}>
          <Skeleton variant="line" width="2rem" height="0.625rem" />
        </span>
      ))}
    </div>
    <div style={desktopMonthSkeletonScrollStyle}>
      <div style={desktopMonthDaysGridStyle}>
        {MONTH_SKELETON_ROWS.map((row) =>
          MONTH_SKELETON_COLUMNS.map((column) => (
            <div key={`${row}-${column}`} style={desktopMonthCellStyle(true)}>
              <Skeleton variant="line" width="1.25rem" height="0.75rem" />
              <Skeleton variant="line" width="80%" height="0.5rem" />
            </div>
          )),
        )}
      </div>
    </div>
  </div>
);
