// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NotificationRowSkeleton } from "../../../notification-row-skeleton/notification-row-skeleton.js";
import { NOTIFICATIONS_SHEET_SKELETON_ROWS } from "../../constants.js";
import {
  notificationsSheetListSkeletonRowStyle,
  notificationsSheetListSkeletonStyle,
} from "./styles.js";

export const NotificationsSheetListSkeleton = () => (
  <div style={notificationsSheetListSkeletonStyle}>
    {NOTIFICATIONS_SHEET_SKELETON_ROWS.map((row) => (
      <div key={row} style={notificationsSheetListSkeletonRowStyle}>
        <NotificationRowSkeleton density="compact" />
      </div>
    ))}
  </div>
);
