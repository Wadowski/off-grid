// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { pageColumnStyle } from "../../../page-column/styles.js";
import {
  SKELETON_CARD_HEIGHT,
  SKELETON_HEADING_WIDTH,
  SKELETON_SUBTITLE_WIDTH,
  shellContentSkeletonGridStyle,
  shellContentSkeletonStyle,
  shellContentSkeletonTitleStyle,
} from "./styles.js";

export const ShellContentSkeleton = () => (
  <div style={pageColumnStyle}>
    <SkeletonGroup testId="shell-content-skeleton">
      <div style={shellContentSkeletonStyle}>
        <div style={shellContentSkeletonTitleStyle}>
          <Skeleton variant="line" width={SKELETON_HEADING_WIDTH} />
          <Skeleton variant="line" width={SKELETON_SUBTITLE_WIDTH} />
        </div>
        <div style={shellContentSkeletonGridStyle}>
          <Skeleton variant="block" height={SKELETON_CARD_HEIGHT} />
          <Skeleton variant="block" height={SKELETON_CARD_HEIGHT} />
          <Skeleton variant="block" height={SKELETON_CARD_HEIGHT} />
        </div>
      </div>
    </SkeletonGroup>
  </div>
);
