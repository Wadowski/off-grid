// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  FILE_DETAILS_SKELETON_ACTION_WIDTHS,
  FILE_DETAILS_SKELETON_ICON_TILE,
  FILE_DETAILS_SKELETON_PROPERTY_ROW_COUNT,
} from "./constants.js";
import {
  fileDetailsSkeletonActionsStyle,
  fileDetailsSkeletonCardStyle,
  fileDetailsSkeletonRowStyle,
  fileDetailsSkeletonStyle,
} from "./styles.js";
import { FileDetailsSkeletonSections } from "./components/file-details-skeleton-sections/file-details-skeleton-sections.js";

export const FileDetailsSkeleton = () => (
  <SkeletonGroup testId="file-details-skeleton">
    <div style={fileDetailsSkeletonStyle}>
      <div style={fileDetailsSkeletonCardStyle}>
        <Skeleton
          variant="block"
          width={FILE_DETAILS_SKELETON_ICON_TILE}
          height={FILE_DETAILS_SKELETON_ICON_TILE}
        />
        <Skeleton variant="line" width="60%" height="1.25rem" />
        <Skeleton variant="line" width="30%" height="0.75rem" />
      </div>
      <div style={fileDetailsSkeletonActionsStyle}>
        {FILE_DETAILS_SKELETON_ACTION_WIDTHS.map((width, index) => (
          <Skeleton key={index} variant="block" width={width} height="2.25rem" />
        ))}
      </div>
      <Skeleton variant="block" width="100%" height="2rem" />
      <div style={fileDetailsSkeletonCardStyle}>
        {Array.from({ length: FILE_DETAILS_SKELETON_PROPERTY_ROW_COUNT }, (_, index) => (
          <div key={index} style={fileDetailsSkeletonRowStyle}>
            <Skeleton variant="line" width="60%" height="0.75rem" />
            <Skeleton variant="line" width="70%" height="0.875rem" />
          </div>
        ))}
      </div>
      <FileDetailsSkeletonSections />
    </div>
  </SkeletonGroup>
);
