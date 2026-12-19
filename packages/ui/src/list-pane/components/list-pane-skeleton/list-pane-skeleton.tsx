// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "../../../skeleton/skeleton.js";
import { SkeletonGroup } from "../../../skeleton-group/skeleton-group.js";
import { listPaneSkeletonCardStyle, listPaneSkeletonListStyle } from "./styles.js";
import type { ListPaneSkeletonProps } from "./types.js";

export const ListPaneSkeleton = ({ testId, count }: ListPaneSkeletonProps) => (
  <SkeletonGroup testId={testId}>
    <div style={listPaneSkeletonListStyle}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} style={listPaneSkeletonCardStyle}>
          <Skeleton variant="line" width="40%" />
          <Skeleton variant="line" width="80%" height="1rem" />
          <Skeleton variant="line" width="100%" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
