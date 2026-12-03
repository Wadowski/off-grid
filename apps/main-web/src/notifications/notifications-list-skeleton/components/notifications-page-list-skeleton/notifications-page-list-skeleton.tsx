// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, Skeleton } from "@offgrid/ui";
import { NotificationRowSkeleton } from "../../../notification-row-skeleton/notification-row-skeleton.js";
import {
  NOTIFICATIONS_PAGE_HEADING_META_WIDTH,
  NOTIFICATIONS_PAGE_HEADING_WIDTH,
  NOTIFICATIONS_PAGE_SKELETON_ROWS,
} from "../../constants.js";
import {
  notificationsPageListSkeletonGroupStyle,
  notificationsPageListSkeletonHeadingStyle,
  notificationsPageListSkeletonStyle,
} from "./styles.js";

export const NotificationsPageListSkeleton = () => (
  <div style={notificationsPageListSkeletonStyle}>
    <div style={notificationsPageListSkeletonGroupStyle}>
      <div style={notificationsPageListSkeletonHeadingStyle}>
        <Skeleton
          variant="line"
          width={NOTIFICATIONS_PAGE_HEADING_WIDTH}
          height={cssVar("line-height-body-md")}
        />
        <Skeleton
          variant="line"
          width={NOTIFICATIONS_PAGE_HEADING_META_WIDTH}
          height={cssVar("line-height-body-sm")}
        />
      </div>
      {NOTIFICATIONS_PAGE_SKELETON_ROWS.map((row) => (
        <NotificationRowSkeleton key={row} density="full" />
      ))}
    </div>
  </div>
);
