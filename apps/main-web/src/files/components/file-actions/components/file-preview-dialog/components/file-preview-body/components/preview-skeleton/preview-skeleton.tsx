// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { PREVIEW_SKELETON_HEIGHT } from "./constants.js";

export const PreviewSkeleton = () => (
  <SkeletonGroup testId="file-preview-skeleton">
    <Skeleton variant="block" width="100%" height={PREVIEW_SKELETON_HEIGHT} />
  </SkeletonGroup>
);
