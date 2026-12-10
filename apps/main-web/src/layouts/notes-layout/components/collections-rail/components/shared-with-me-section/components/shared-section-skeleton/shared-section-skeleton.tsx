// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";

const SKELETON_LINE_ROWS = [0, 1, 2];

export const SharedSectionSkeleton = () => (
  <div aria-busy="true" data-testid="rail-shared-skeleton">
    <SkeletonGroup>
      {SKELETON_LINE_ROWS.map((row) => (
        <Skeleton key={row} variant="line" width="100%" height="1.25rem" />
      ))}
    </SkeletonGroup>
  </div>
);
