// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { skeletonPersonRowStyle, skeletonPersonTextStyle } from "./styles.js";

export const SkeletonPersonRow = () => (
  <div style={skeletonPersonRowStyle}>
    <Skeleton variant="avatar" />
    <div style={skeletonPersonTextStyle}>
      <Skeleton variant="line" width="45%" height="0.875rem" />
      <Skeleton variant="line" width="25%" height="0.75rem" />
    </div>
  </div>
);
