// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { nutritionSkeletonStyle, tileSkeletonsStyle } from "./styles.js";
import type { NutritionSkeletonProps } from "./types.js";

export const NutritionSkeleton = ({ wide }: NutritionSkeletonProps) => (
  <SkeletonGroup testId="nutrition-loading" labelTextId="food.nutrition.loading">
    <div style={nutritionSkeletonStyle}>
      <Skeleton height="13rem" />
      <div style={tileSkeletonsStyle(wide)}>
        <Skeleton height="6rem" />
        <Skeleton height="6rem" />
        <Skeleton height="6rem" />
      </div>
    </div>
  </SkeletonGroup>
);
