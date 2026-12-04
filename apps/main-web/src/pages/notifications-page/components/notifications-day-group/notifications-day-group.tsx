// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListItem, Text, useEnteringIds, useExitingItems } from "@offgrid/ui";
import { useMemo } from "react";
import { NotificationCard } from "../../../../notifications/index.js";
import { NotificationsDayGroupTitle } from "./components/notifications-day-group-title/notifications-day-group-title.js";
import {
  notificationsDayGroupCardsStyle,
  notificationsDayGroupHeadingStyle,
  notificationsDayGroupStyle,
} from "./styles.js";
import type { NotificationsDayGroupProps } from "./types.js";

export const NotificationsDayGroup = ({
  group,
  onOpen,
  onMarkRead,
}: NotificationsDayGroupProps) => {
  const isRelativeDay = "textId" in group.label;
  const { rows, removeExited } = useExitingItems(group.items);
  const noticeIds = useMemo(() => group.items.map((notice) => notice.id), [group.items]);
  const { enteringIds, markEntered } = useEnteringIds(noticeIds);
  return (
    <section style={notificationsDayGroupStyle} data-testid="notifications-day-group">
      <div style={notificationsDayGroupHeadingStyle}>
        <NotificationsDayGroupTitle label={group.label} />
        {isRelativeDay ? (
          <Text
            element="span"
            variant="caption"
            textId="notifications.updates"
            values={{ count: group.items.length }}
            data-testid="notifications-day-group-count"
          />
        ) : null}
      </div>
      <ul style={notificationsDayGroupCardsStyle}>
        {rows.map((notice) => (
          <ListItem
            key={notice.id}
            isEntering={enteringIds.has(notice.id)}
            isExiting={notice.exiting}
            onEntered={() => markEntered(notice.id)}
            onExited={() => removeExited(notice.id)}
          >
            <NotificationCard
              notice={notice}
              density="full"
              onOpen={onOpen}
              onMarkRead={onMarkRead}
            />
          </ListItem>
        ))}
      </ul>
    </section>
  );
};
