// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { searchGroupSkeletonStyle } from "./styles.js";

const SKELETON_ROW_COUNT = 3;

export const SearchGroupSkeleton = () => (
  <div style={searchGroupSkeletonStyle} data-testid="search-group-skeleton" aria-hidden="true">
    {Array.from({ length: SKELETON_ROW_COUNT }, (_row, index) => (
      <Skeleton key={index} variant="line" height="20px" />
    ))}
  </div>
);
