// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";

export const NOTIFICATION_ROW_SKELETON_TEST_ID = "notification-row-skeleton";

export const NOTIFICATION_ROW_SKELETON_ICON_SIZE = cssVar("space-9");

export const NOTIFICATION_ROW_SKELETON_LINE_WIDTHS = {
  header: "40%",
  title: "60%",
  body: "85%",
} as const;
