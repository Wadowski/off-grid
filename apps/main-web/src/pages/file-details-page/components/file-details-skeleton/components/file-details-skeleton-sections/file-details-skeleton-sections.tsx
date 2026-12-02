// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { fileDetailsSkeletonCardStyle } from "../../styles.js";

export const FileDetailsSkeletonSections = () => (
  <>
    <div style={fileDetailsSkeletonCardStyle}>
      <Skeleton variant="line" width="8rem" height="0.875rem" />
      <Skeleton variant="avatar" />
      <Skeleton variant="line" width="45%" height="0.875rem" />
    </div>
    <div style={fileDetailsSkeletonCardStyle}>
      <Skeleton variant="line" width="8rem" height="0.875rem" />
      <Skeleton variant="block" width="100%" height="2.5rem" />
      <Skeleton variant="block" width="100%" height="2.5rem" />
      <Skeleton variant="block" width="100%" height="2.5rem" />
    </div>
  </>
);
