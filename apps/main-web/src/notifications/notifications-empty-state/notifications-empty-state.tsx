// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { notificationsEmptyStateLayouts } from "./styles.js";
import type { NotificationsEmptyStateProps } from "./types.js";

export const NotificationsEmptyState = ({ layout = "page" }: NotificationsEmptyStateProps) => (
  <EmptyState
    testId="notifications-empty-state"
    titleTextId="notifications.empty.title"
    hintTextId="notifications.empty.body"
    hintVariant="body"
    {...notificationsEmptyStateLayouts[layout]}
  />
);
