// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  profileCardStyle,
  profileTextStyle,
} from "../../../settings-page/components/settings-profile-card/styles.js";

export const AdminEmailStatusSkeleton = () => (
  <SkeletonGroup testId="admin-email-status-skeleton">
    <div style={profileCardStyle}>
      <Skeleton variant="block" width="2rem" height="2rem" />
      <div style={profileTextStyle}>
        <Skeleton variant="line" width="40%" height="1rem" />
        <Skeleton variant="line" width="70%" height="0.75rem" />
      </div>
    </div>
  </SkeletonGroup>
);
