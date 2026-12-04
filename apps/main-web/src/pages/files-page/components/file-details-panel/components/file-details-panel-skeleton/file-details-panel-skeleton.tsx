// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  PANEL_SKELETON_PROPERTY_ROW_COUNT,
  PANEL_SKELETON_VERSION_ROW_COUNT,
} from "./constants.js";
import {
  panelSkeletonSectionStyle,
  panelSkeletonStyle,
  panelSkeletonSummaryStyle,
} from "./styles.js";

export const FileDetailsPanelSkeleton = () => (
  <SkeletonGroup testId="file-details-panel-skeleton">
    <div style={panelSkeletonStyle}>
      <div style={panelSkeletonSummaryStyle}>
        <Skeleton variant="block" width="2.5rem" height="2.5rem" />
        <Skeleton variant="line" width="70%" height="1rem" />
        <Skeleton variant="line" width="30%" height="0.75rem" />
      </div>
      <div style={panelSkeletonSectionStyle}>
        <Skeleton variant="line" width="7rem" height="0.75rem" />
        {Array.from({ length: PANEL_SKELETON_PROPERTY_ROW_COUNT }, (_, index) => (
          <Skeleton key={index} variant="line" width="100%" height="0.875rem" />
        ))}
      </div>
      <div style={panelSkeletonSectionStyle}>
        <Skeleton variant="line" width="7rem" height="0.75rem" />
        {Array.from({ length: PANEL_SKELETON_VERSION_ROW_COUNT }, (_, index) => (
          <Skeleton key={index} variant="block" width="100%" height="2.5rem" />
        ))}
      </div>
    </div>
  </SkeletonGroup>
);
