// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AsyncResourceView } from "../../../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../../../async-resource/to-async-resource.js";
import {
  isInboxLoading,
  NotificationsEmptyState,
  NotificationsErrorState,
  NotificationsListSkeleton,
} from "../../../../notifications/index.js";
import { NotificationsDayGroup } from "../notifications-day-group/notifications-day-group.js";
import { NotificationsListFooter } from "../notifications-list-footer/notifications-list-footer.js";
import { notificationsBodyStyle } from "./styles.js";
import type { NotificationsBodyProps } from "./types.js";

export const NotificationsBody = ({ layout, inbox, groups, onOpen }: NotificationsBodyProps) => {
  if (inbox.status === "error" && inbox.errorKind === "load") {
    return <NotificationsErrorState onRetry={() => void inbox.reload()} />;
  }
  return (
    <AsyncResourceView
      resource={toAsyncResource(isInboxLoading(inbox) ? "loading" : "ready", inbox.items)}
      skeleton={<NotificationsListSkeleton layout="page" />}
      isEmpty={(items) => items.length === 0}
      empty={<NotificationsEmptyState />}
      errorTextId="notifications.error.title"
      onRetry={() => void inbox.reload()}
    >
      {() => (
        <div style={notificationsBodyStyle}>
          {groups.map((group) => (
            <NotificationsDayGroup
              key={group.dateKey}
              group={group}
              onOpen={onOpen}
              onMarkRead={inbox.markRead}
            />
          ))}
          <NotificationsListFooter
            layout={layout}
            shown={inbox.items.length}
            total={inbox.total}
            hasNextPage={inbox.nextCursor !== null}
            loadMoreFailed={inbox.errorKind === "loadMore"}
            onLoadOlder={inbox.loadMore}
          />
        </div>
      )}
    </AsyncResourceView>
  );
};
