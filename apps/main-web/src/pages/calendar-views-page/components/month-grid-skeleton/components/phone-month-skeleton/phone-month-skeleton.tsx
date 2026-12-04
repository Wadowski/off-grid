// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import {
  monthDayCellStyle,
  monthDaysGridStyle,
  monthGridCardStyle,
  monthSectionStyle,
  monthWeekdayRowStyle,
} from "../../../month-grid/styles.js";
import {
  MONTH_SKELETON_COLUMNS,
  MONTH_SKELETON_ROWS,
  MONTH_SKELETON_SELECTED_ROWS,
} from "../../constants.js";
import { monthSelectedListStyle } from "../../styles.js";

export const PhoneMonthSkeleton = () => (
  <>
    <section style={monthSectionStyle}>
      <div style={monthGridCardStyle}>
        <div style={monthWeekdayRowStyle} aria-hidden="true">
          {MONTH_SKELETON_COLUMNS.map((column) => (
            <Skeleton key={column} variant="line" width="1rem" height="0.625rem" />
          ))}
        </div>
        <div style={monthDaysGridStyle}>
          {MONTH_SKELETON_ROWS.map((row) =>
            MONTH_SKELETON_COLUMNS.map((column) => (
              <div key={`${row}-${column}`} style={monthDayCellStyle(true)}>
                <Skeleton variant="circle" width="1.75rem" height="1.75rem" />
                <Skeleton variant="circle" width="0.375rem" height="0.375rem" />
              </div>
            )),
          )}
        </div>
      </div>
    </section>
    <div style={monthSelectedListStyle}>
      {MONTH_SKELETON_SELECTED_ROWS.map((row) => (
        <Skeleton key={row} variant="line" width="100%" height="2.5rem" />
      ))}
    </div>
  </>
);
