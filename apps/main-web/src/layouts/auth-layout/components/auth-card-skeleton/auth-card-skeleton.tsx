// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  AUTH_SKELETON_BUTTON_HEIGHT,
  AUTH_SKELETON_FIELD_HEIGHT,
  AUTH_SKELETON_HEADING_WIDTH,
  authCardSkeletonFieldsStyle,
  authCardSkeletonStyle,
} from "./styles.js";

export const AuthCardSkeleton = () => (
  <SkeletonGroup testId="auth-card-skeleton">
    <div style={authCardSkeletonStyle}>
      <Skeleton variant="avatar" />
      <Skeleton variant="line" width={AUTH_SKELETON_HEADING_WIDTH} />
      <div style={authCardSkeletonFieldsStyle}>
        <Skeleton variant="block" height={AUTH_SKELETON_FIELD_HEIGHT} />
        <Skeleton variant="block" height={AUTH_SKELETON_FIELD_HEIGHT} />
      </div>
      <Skeleton variant="block" height={AUTH_SKELETON_BUTTON_HEIGHT} />
    </div>
  </SkeletonGroup>
);
