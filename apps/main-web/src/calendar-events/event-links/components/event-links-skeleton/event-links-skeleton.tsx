// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import {
  eventLinksSkeletonRowStyle,
  eventLinksSkeletonRowsStyle,
} from "./styles.js";
import type { EventLinksSkeletonProps } from "./types.js";

export const EventLinksSkeleton = ({ rows }: EventLinksSkeletonProps) => (
  <SkeletonGroup testId="event-links-skeleton">
    <div style={eventLinksSkeletonRowsStyle}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} style={eventLinksSkeletonRowStyle}>
          <Skeleton variant="line" width="60%" height="2.5rem" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
