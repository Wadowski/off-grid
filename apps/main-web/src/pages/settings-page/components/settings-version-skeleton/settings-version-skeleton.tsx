// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { versionRowStyle } from "../settings-version-row/styles.js";

export const SettingsVersionSkeleton = () => (
  <SkeletonGroup testId="settings-version-skeleton">
    <div style={versionRowStyle}>
      <Skeleton variant="line" width="8rem" height="0.75rem" />
    </div>
  </SkeletonGroup>
);
