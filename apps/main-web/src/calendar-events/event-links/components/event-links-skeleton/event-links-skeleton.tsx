// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkListSkeleton } from "@offgrid/ui";
import type { EventLinksSkeletonProps } from "./types.js";

export const EventLinksSkeleton = ({ rows, variant }: EventLinksSkeletonProps) => (
  <EntityLinkListSkeleton rows={rows} variant={variant} testId="event-links-skeleton" />
);
