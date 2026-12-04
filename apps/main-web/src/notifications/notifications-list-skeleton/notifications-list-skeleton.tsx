// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { NotificationsPageListSkeleton } from "./components/notifications-page-list-skeleton/notifications-page-list-skeleton.js";
import { NotificationsSheetListSkeleton } from "./components/notifications-sheet-list-skeleton/notifications-sheet-list-skeleton.js";
import { NOTIFICATIONS_LIST_SKELETON_TEST_ID } from "./constants.js";
import type { NotificationsListSkeletonProps } from "./types.js";

export const NotificationsListSkeleton = ({ layout }: NotificationsListSkeletonProps) => (
  <SkeletonGroup testId={NOTIFICATIONS_LIST_SKELETON_TEST_ID}>
    {layout === "page" ? <NotificationsPageListSkeleton /> : <NotificationsSheetListSkeleton />}
  </SkeletonGroup>
);
