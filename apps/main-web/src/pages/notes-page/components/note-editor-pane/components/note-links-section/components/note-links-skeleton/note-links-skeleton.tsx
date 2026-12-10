// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkListSkeleton } from "@offgrid/ui";
import type { NoteLinksSkeletonProps } from "./types.js";

export const NoteLinksSkeleton = ({ variant }: NoteLinksSkeletonProps) => (
  <EntityLinkListSkeleton rows={2} variant={variant} testId="note-links-skeleton" />
);
