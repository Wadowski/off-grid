// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "../skeleton/skeleton.js";
import { SkeletonGroup } from "../skeleton-group/skeleton-group.js";
import { railSkeletonStyle } from "./styles.js";

const SKELETON_FOLDER_ROWS = [0, 1, 2, 3];
const SKELETON_TAG_CHIPS = [0, 1, 2];

export const RailSkeleton = () => (
  <div style={railSkeletonStyle} aria-busy="true" data-testid="rail-skeleton">
    <SkeletonGroup>
      <Skeleton variant="line" width="60%" height="1.25rem" />
      {SKELETON_FOLDER_ROWS.map((row) => (
        <Skeleton key={row} variant="line" width="100%" height="2rem" />
      ))}
      <Skeleton variant="block" width="100%" height="3rem" />
      <div style={railSkeletonStyle}>
        {SKELETON_TAG_CHIPS.map((chip) => (
          <Skeleton key={chip} variant="block" width="4.5rem" height="1.5rem" />
        ))}
      </div>
    </SkeletonGroup>
  </div>
);
