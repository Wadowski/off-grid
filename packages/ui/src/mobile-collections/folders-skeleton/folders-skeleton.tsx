// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "../../skeleton/skeleton.js";
import { SkeletonGroup } from "../../skeleton-group/skeleton-group.js";
import { foldersSkeletonStyle } from "./styles.js";
import type { FoldersSkeletonProps } from "./types.js";

const SKELETON_ROWS = [0, 1, 2, 3];

export const FoldersSkeleton = ({ testId }: FoldersSkeletonProps) => (
  <div style={foldersSkeletonStyle} aria-busy="true" data-testid={testId}>
    <SkeletonGroup>
      {SKELETON_ROWS.map((row) => (
        <Skeleton key={row} variant="block" width="100%" height="3.5rem" />
      ))}
    </SkeletonGroup>
  </div>
);
