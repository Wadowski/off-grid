// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "../../../skeleton/skeleton.js";
import { SkeletonGroup } from "../../../skeleton-group/skeleton-group.js";
import type { SharedSectionSkeletonProps } from "../../types.js";

const SKELETON_LINE_ROWS = [0, 1, 2];

export const SharedSectionSkeleton = ({ testId }: SharedSectionSkeletonProps) => (
  <div aria-busy="true" data-testid={testId}>
    <SkeletonGroup>
      {SKELETON_LINE_ROWS.map((row) => (
        <Skeleton key={row} variant="line" width="100%" height="1.25rem" />
      ))}
    </SkeletonGroup>
  </div>
);
