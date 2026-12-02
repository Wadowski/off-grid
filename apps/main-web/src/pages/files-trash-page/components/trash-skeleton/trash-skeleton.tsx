// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { TRASH_SKELETON_ROW_COUNT } from "./constants.js";
import { TrashPhoneRowSkeleton } from "./trash-phone-row-skeleton.js";
import { TrashTableRowSkeleton } from "./trash-table-row-skeleton.js";
import type { TrashSkeletonProps } from "./types.js";

export const TrashSkeleton = ({ phone }: TrashSkeletonProps) => (
  <SkeletonGroup testId="trash-skeleton">
    {Array.from({ length: TRASH_SKELETON_ROW_COUNT }, (_, index) =>
      phone ? <TrashPhoneRowSkeleton key={index} /> : <TrashTableRowSkeleton key={index} />,
    )}
  </SkeletonGroup>
);
