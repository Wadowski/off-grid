// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  DRIVE_SWITCHER_SKELETON_GROUP_ROWS,
  DRIVE_SWITCHER_SKELETON_ROW_HEIGHT,
} from "./constants.js";
import { driveSwitcherSkeletonGroupStyle, driveSwitcherSkeletonStyle } from "./styles.js";

export const DriveSwitcherSkeleton = () => (
  <SkeletonGroup testId="drive-switcher-skeleton">
    <div style={driveSwitcherSkeletonStyle}>
      {DRIVE_SWITCHER_SKELETON_GROUP_ROWS.map((rowCount, groupIndex) => (
        <div key={groupIndex} style={driveSwitcherSkeletonGroupStyle}>
          <Skeleton variant="line" width="7rem" height="0.75rem" />
          {Array.from({ length: rowCount }, (_, rowIndex) => (
            <Skeleton
              key={rowIndex}
              variant="block"
              width="100%"
              height={DRIVE_SWITCHER_SKELETON_ROW_HEIGHT}
            />
          ))}
        </div>
      ))}
      <Skeleton variant="block" width="100%" height="2rem" />
    </div>
  </SkeletonGroup>
);
