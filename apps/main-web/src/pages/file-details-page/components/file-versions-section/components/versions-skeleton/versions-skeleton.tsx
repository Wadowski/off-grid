// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { VERSIONS_SKELETON_ROW_COUNT } from "./constants.js";
import { versionsSkeletonStyle } from "./styles.js";

export const VersionsSkeleton = () => (
  <SkeletonGroup testId="file-versions-skeleton">
    <div style={versionsSkeletonStyle}>
      {Array.from({ length: VERSIONS_SKELETON_ROW_COUNT }, (_, index) => (
        <Skeleton key={index} variant="block" width="100%" height="2.5rem" />
      ))}
    </div>
  </SkeletonGroup>
);
