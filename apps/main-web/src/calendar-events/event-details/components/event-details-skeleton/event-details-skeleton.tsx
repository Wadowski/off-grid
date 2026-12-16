// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { bodyStyleOf } from "../../body-style-of.js";
import { detailsCardStyle } from "../../event-details-body/styles.js";
import { eventDetailsSkeletonLinesStyle, eventDetailsSkeletonRowStyle } from "./styles.js";
import type { EventDetailsSkeletonProps } from "./types.js";

export const EventDetailsSkeleton = ({ layout }: EventDetailsSkeletonProps) => (
  <SkeletonGroup testId="event-details-skeleton">
    <div style={bodyStyleOf(layout)}>
      <Skeleton variant="line" width="70%" height="1.5rem" />
      <div style={detailsCardStyle}>
        <div style={eventDetailsSkeletonRowStyle}>
          <Skeleton variant="circle" width="1.125rem" height="1.125rem" />
          <div style={eventDetailsSkeletonLinesStyle}>
            <Skeleton variant="line" width="55%" height="1rem" />
          </div>
        </div>
        <div style={eventDetailsSkeletonRowStyle}>
          <Skeleton variant="line" width="40%" height="0.875rem" />
        </div>
      </div>
      <div style={detailsCardStyle}>
        <div style={eventDetailsSkeletonRowStyle}>
          <Skeleton variant="circle" width="1.125rem" height="1.125rem" />
          <Skeleton variant="line" width="50%" height="0.875rem" />
        </div>
      </div>
      <div style={detailsCardStyle}>
        <div style={eventDetailsSkeletonRowStyle}>
          <Skeleton variant="circle" width="1.125rem" height="1.125rem" />
          <Skeleton variant="line" width="35%" height="0.875rem" />
        </div>
      </div>
    </div>
  </SkeletonGroup>
);
