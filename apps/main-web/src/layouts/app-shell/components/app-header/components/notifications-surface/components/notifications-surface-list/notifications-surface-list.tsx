// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { AsyncResourceView } from "../../../../../../../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../../../../../../../async-resource/to-async-resource.js";
import {
  isInboxLoading,
  NotificationCard,
  NotificationsEmptyState,
  NotificationsErrorState,
  NotificationsListSkeleton,
  sliceFirstPage,
} from "../../../../../../../../notifications/index.js";
import { notificationsSurfaceCardRowStyle, notificationsSurfaceListStyle } from "../../styles.js";
import type { NotificationsSurfaceListProps } from "./types.js";

export const NotificationsSurfaceList = ({
  inbox,
  onOpen,
  limit,
}: NotificationsSurfaceListProps) => {
  if (inbox.status === "error" && inbox.errorKind === "load") {
    return <NotificationsErrorState layout="sheet" onRetry={() => void inbox.reload()} />;
  }
  return (
    <AsyncResourceView
      resource={toAsyncResource(isInboxLoading(inbox) ? "loading" : "ready", inbox.items)}
      skeleton={<NotificationsListSkeleton layout="sheet" />}
      isEmpty={(items) => items.length === 0}
      empty={<NotificationsEmptyState layout="sheet" />}
      errorTextId="notifications.error.title"
      onRetry={() => void inbox.reload()}
    >
      {() => (
        <div style={notificationsSurfaceListStyle}>
          {inbox.errorKind === "stream" ? (
            <Text variant="status" textId="notifications.liveUpdatesUnavailable" />
          ) : null}
          {sliceFirstPage(inbox.items, limit).map((notice) => (
            <div key={notice.id} style={notificationsSurfaceCardRowStyle}>
              <NotificationCard
                notice={notice}
                density="compact"
                onOpen={onOpen}
                onMarkRead={inbox.markRead}
              />
            </div>
          ))}
        </div>
      )}
    </AsyncResourceView>
  );
};
