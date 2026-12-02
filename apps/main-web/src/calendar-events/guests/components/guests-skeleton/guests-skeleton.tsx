// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { guestsSkeletonRowStyle, guestsSkeletonRowsStyle } from "./styles.js";
import type { GuestsSkeletonProps } from "./types.js";

export const GuestsSkeleton = ({ rows, testId }: GuestsSkeletonProps) => (
  <SkeletonGroup testId={testId}>
    <div style={guestsSkeletonRowsStyle}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} style={guestsSkeletonRowStyle}>
          <Skeleton variant="avatar" width="2rem" height="2rem" />
          <Skeleton variant="line" width="45%" height="0.875rem" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
