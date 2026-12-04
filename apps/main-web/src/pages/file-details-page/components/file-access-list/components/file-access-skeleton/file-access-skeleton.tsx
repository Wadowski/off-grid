// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { ACCESS_SKELETON_ROW_COUNT } from "./constants.js";
import { SkeletonPersonRow } from "../skeleton-person-row/skeleton-person-row.js";
import { skeletonListStyle } from "./styles.js";

export const FileAccessSkeleton = () => (
  <SkeletonGroup testId="file-access-skeleton">
    <div style={skeletonListStyle}>
      {Array.from({ length: ACCESS_SKELETON_ROW_COUNT }, (_, index) => (
        <SkeletonPersonRow key={index} />
      ))}
    </div>
  </SkeletonGroup>
);
