// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { trashPhoneRowSkeletonStyle, trashSkeletonTextStyle } from "./styles.js";

export const TrashPhoneRowSkeleton = () => (
  <div style={trashPhoneRowSkeletonStyle}>
    <Skeleton variant="circle" width="2.5rem" height="2.5rem" />
    <div style={trashSkeletonTextStyle}>
      <Skeleton variant="line" width="65%" height="0.875rem" />
      <Skeleton variant="line" width="35%" height="0.75rem" />
    </div>
  </div>
);
