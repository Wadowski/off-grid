// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "../../../../../skeleton/skeleton.js";
import { shareListSkeletonStyle } from "./styles.js";

export const ShareListSkeleton = () => (
  <div style={shareListSkeletonStyle} data-testid="share-list-skeleton">
    <Skeleton variant="line" height="2.5rem" />
    <Skeleton variant="line" height="2.5rem" />
  </div>
);
