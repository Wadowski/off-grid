// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { DESKTOP_WEEK_SIZE, PHONE_WEEK_SIZE } from "../week-grid/constants.js";
import {
  weekDesktopBodyStyle,
  weekDesktopFixedRowsStyle,
  weekDesktopPanelStyle,
  weekPhoneScrollStyle,
} from "../week-grid/styles.js";
import { WeekSkeletonBody } from "./components/week-skeleton-body/week-skeleton-body.js";
import { WeekSkeletonHead } from "./components/week-skeleton-head/week-skeleton-head.js";
import { weekSkeletonOverflowStyle } from "./styles.js";
import type { WeekGridSkeletonProps } from "./types.js";

export const WeekGridSkeleton = ({ narrow }: WeekGridSkeletonProps) => {
  const size = narrow ? PHONE_WEEK_SIZE : DESKTOP_WEEK_SIZE;
  return (
    <SkeletonGroup testId="calendar-week-skeleton">
      {narrow ? (
        <div style={{ ...weekPhoneScrollStyle(size.scrollHeight), ...weekSkeletonOverflowStyle }}>
          <WeekSkeletonHead gutter={size.gutter} />
          <WeekSkeletonBody gutter={size.gutter} hourPx={size.hourPx} />
        </div>
      ) : (
        <div style={weekDesktopPanelStyle}>
          <div style={weekDesktopFixedRowsStyle(0)}>
            <WeekSkeletonHead gutter={size.gutter} />
          </div>
          <div style={{ ...weekDesktopBodyStyle, ...weekSkeletonOverflowStyle }}>
            <WeekSkeletonBody gutter={size.gutter} hourPx={size.hourPx} />
          </div>
        </div>
      )}
    </SkeletonGroup>
  );
};
