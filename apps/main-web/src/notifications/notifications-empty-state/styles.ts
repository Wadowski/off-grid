// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, type EmptyStateProps, tokens } from "@offgrid/ui";
import type { NotificationsStateLayout } from "../types.js";

export const notificationsEmptyStateLayouts: Readonly<
  Record<NotificationsStateLayout, Partial<EmptyStateProps>>
> = {
  page: {
    iconName: "notifications_none",
    iconSize: "1.125rem",
    iconTileSize: cssVar("space-9"),
  },
  sheet: {
    iconName: null,
    layout: "start",
    padding: tokens.space[4],
  },
};
