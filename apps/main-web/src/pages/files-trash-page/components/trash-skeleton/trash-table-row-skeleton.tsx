// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { trashTableRowSkeletonStyle } from "./styles.js";

export const TrashTableRowSkeleton = () => (
  <div style={trashTableRowSkeletonStyle}>
    <Skeleton variant="line" width="60%" height="0.875rem" />
    <Skeleton variant="line" width="5rem" height="0.75rem" />
    <Skeleton variant="line" width="3.5rem" height="0.75rem" />
    <Skeleton variant="block" width="100%" height="2rem" />
  </div>
);
