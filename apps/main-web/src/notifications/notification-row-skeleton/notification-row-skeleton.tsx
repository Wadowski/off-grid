// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, Skeleton } from "@offgrid/ui";
import {
  NOTIFICATION_ROW_SKELETON_ICON_SIZE,
  NOTIFICATION_ROW_SKELETON_LINE_WIDTHS,
  NOTIFICATION_ROW_SKELETON_TEST_ID,
} from "./constants.js";
import {
  notificationRowSkeletonActivatorStyle,
  notificationRowSkeletonHeaderStyle,
  notificationRowSkeletonRootStyle,
  notificationRowSkeletonTextStyle,
} from "./styles.js";
import type { NotificationRowSkeletonProps } from "./types.js";

export const NotificationRowSkeleton = ({ density }: NotificationRowSkeletonProps) => (
  <div
    style={notificationRowSkeletonRootStyle(density)}
    data-testid={NOTIFICATION_ROW_SKELETON_TEST_ID}
  >
    <div style={notificationRowSkeletonActivatorStyle}>
      <Skeleton
        variant="block"
        width={NOTIFICATION_ROW_SKELETON_ICON_SIZE}
        height={NOTIFICATION_ROW_SKELETON_ICON_SIZE}
      />
      <div style={notificationRowSkeletonTextStyle}>
        <div style={notificationRowSkeletonHeaderStyle}>
          <Skeleton
            variant="line"
            width={NOTIFICATION_ROW_SKELETON_LINE_WIDTHS.header}
            height={cssVar("line-height-label-sm")}
          />
        </div>
        <Skeleton
          variant="line"
          width={NOTIFICATION_ROW_SKELETON_LINE_WIDTHS.title}
          height={cssVar("line-height-body-md")}
        />
        <Skeleton
          variant="line"
          width={NOTIFICATION_ROW_SKELETON_LINE_WIDTHS.body}
          height={cssVar("line-height-body-sm")}
        />
      </div>
    </div>
  </div>
);
