// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { familyManagerActionsSkeletonStyle } from "./styles.js";

export const FamilyManagerActionsSkeleton = () => (
  <SkeletonGroup testId="family-manager-actions-skeleton">
    <div style={familyManagerActionsSkeletonStyle}>
      <Skeleton variant="block" width="5rem" height="2rem" />
      <Skeleton variant="block" width="4.5rem" height="2rem" />
    </div>
  </SkeletonGroup>
);
