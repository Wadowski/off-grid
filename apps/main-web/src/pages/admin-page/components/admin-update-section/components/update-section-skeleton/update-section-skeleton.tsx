// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { UpdateSectionSkeletonRows } from "./update-section-skeleton-rows.js";

export const UpdateSectionSkeleton = () => (
  <SkeletonGroup testId="admin-update-skeleton">
    <UpdateSectionSkeletonRows />
  </SkeletonGroup>
);
