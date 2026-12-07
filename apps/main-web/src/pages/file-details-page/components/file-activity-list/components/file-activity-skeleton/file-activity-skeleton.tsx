// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { ACTIVITY_SKELETON_ROW_COUNT } from "./constants.js";
import { SkeletonPersonRow } from "../../../file-access-list/components/skeleton-person-row/skeleton-person-row.js";
import { skeletonActivityListStyle } from "./styles.js";

export const FileActivitySkeleton = () => (
  <SkeletonGroup testId="file-activity-skeleton">
    <div style={skeletonActivityListStyle}>
      {Array.from({ length: ACTIVITY_SKELETON_ROW_COUNT }, (_, index) => (
        <SkeletonPersonRow key={index} />
      ))}
    </div>
  </SkeletonGroup>
);
