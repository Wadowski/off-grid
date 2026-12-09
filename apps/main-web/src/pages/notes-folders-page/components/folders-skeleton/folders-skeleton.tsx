// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { foldersSkeletonStyle } from "./styles.js";

const SKELETON_ROWS = [0, 1, 2, 3];

export const FoldersSkeleton = () => (
  <div style={foldersSkeletonStyle} aria-busy="true" data-testid="folders-skeleton">
    <SkeletonGroup>
      {SKELETON_ROWS.map((row) => (
        <Skeleton key={row} variant="block" width="100%" height="3.5rem" />
      ))}
    </SkeletonGroup>
  </div>
);
