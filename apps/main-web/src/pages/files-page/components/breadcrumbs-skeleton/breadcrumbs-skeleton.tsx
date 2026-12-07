// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { BREADCRUMBS_SKELETON_WIDTHS } from "./constants.js";
import { breadcrumbsSkeletonStyle } from "./styles.js";

export const BreadcrumbsSkeleton = () => (
  <SkeletonGroup testId="files-breadcrumbs-skeleton">
    <div style={breadcrumbsSkeletonStyle}>
      {BREADCRUMBS_SKELETON_WIDTHS.map((width, index) => (
        <Skeleton key={index} variant="line" width={width} height="0.875rem" />
      ))}
    </div>
  </SkeletonGroup>
);
