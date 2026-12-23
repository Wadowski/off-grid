// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Skeleton, SkeletonGroup } from "@offgrid/ui";

export const MealDetailsSkeleton = () => (
  <SkeletonGroup testId="meal-details-loading">
    <Card variant="outlined">
      <Skeleton variant="line" width="40%" />
      <Skeleton variant="block" height="8rem" />
    </Card>
  </SkeletonGroup>
);
