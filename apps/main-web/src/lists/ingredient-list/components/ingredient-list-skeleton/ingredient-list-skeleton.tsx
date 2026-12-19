// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";

export const IngredientListSkeleton = () => (
  <SkeletonGroup testId="ingredient-list-skeleton">
    <Skeleton variant="block" height="4rem" />
    <Skeleton variant="block" height="4rem" />
    <Skeleton variant="block" height="4rem" />
  </SkeletonGroup>
);
