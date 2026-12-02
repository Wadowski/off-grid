// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { PageColumn } from "../../../page-column/page-column.js";
import {
  SKELETON_CARD_HEIGHT,
  SKELETON_HEADING_WIDTH,
  SKELETON_SUBTITLE_WIDTH,
  shellContentSkeletonGridStyle,
  shellContentSkeletonStyle,
  shellContentSkeletonTitleStyle,
} from "./styles.js";

export const ShellContentSkeleton = () => (
  <PageColumn>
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
  </PageColumn>
);
