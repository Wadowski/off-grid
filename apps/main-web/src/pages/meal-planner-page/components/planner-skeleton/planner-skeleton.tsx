// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { GRID_SKELETON_CELL_COUNT } from "../../../../food/constants.js";
import { daySkeletonStyle, gridSkeletonStyle } from "./styles.js";
import type { PlannerSkeletonProps } from "./types.js";

export const PlannerSkeleton = ({ wide }: PlannerSkeletonProps) => (
  <SkeletonGroup testId="meal-planner-loading" labelTextId="food.planner.loading">
    {wide ? (
      <div style={gridSkeletonStyle}>
        {Array.from({ length: GRID_SKELETON_CELL_COUNT }, (_, index) => (
          <Skeleton key={index} height={index < 8 ? "5rem" : "8rem"} />
        ))}
      </div>
    ) : (
      <div style={daySkeletonStyle}>
        <Skeleton height="3.75rem" />
        <Skeleton height="4.25rem" />
        <Skeleton height="4.25rem" />
        <Skeleton height="4.25rem" />
      </div>
    )}
  </SkeletonGroup>
);
