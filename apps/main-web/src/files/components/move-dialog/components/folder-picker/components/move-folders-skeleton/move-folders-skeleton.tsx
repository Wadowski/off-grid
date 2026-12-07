// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { MOVE_FOLDERS_SKELETON_ROW_COUNT } from "./constants.js";
import { moveFoldersSkeletonStyle } from "./styles.js";

export const MoveFoldersSkeleton = () => (
  <SkeletonGroup testId="move-folders-skeleton">
    <div style={moveFoldersSkeletonStyle}>
      {Array.from({ length: MOVE_FOLDERS_SKELETON_ROW_COUNT }, (_, index) => (
        <Skeleton key={index} variant="line" width="60%" height="0.875rem" />
      ))}
    </div>
  </SkeletonGroup>
);
