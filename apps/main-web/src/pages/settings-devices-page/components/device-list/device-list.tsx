// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, ListItem, Text, useEnteringIds, useExitingItems } from "@offgrid/ui";
import { useMemo } from "react";
import { settingsDeviceListStyle, settingsDeviceRowStyle } from "../../styles.js";
import type { DeviceListProps } from "./types.js";

export const DeviceList = ({ sessions, onEndSession }: DeviceListProps) => {
  const { rows, removeExited } = useExitingItems(sessions);
  const sessionIds = useMemo(() => sessions.map((session) => session.id), [sessions]);
  const { enteringIds, markEntered } = useEnteringIds(sessionIds);

  return (
    <ul style={settingsDeviceListStyle} data-testid="settings-device-list">
      {rows.map((session) => (
        <ListItem
          key={session.id}
          style={settingsDeviceRowStyle}
          isEntering={enteringIds.has(session.id)}
          isExiting={session.exiting}
          onEntered={() => markEntered(session.id)}
          onExited={() => removeExited(session.id)}
        >
          <div>
            {session.deviceLabel === null ? (
              <Text variant="label" textId="settings.unnamedDevice" />
            ) : (
              <Text variant="label" value={session.deviceLabel} />
            )}
            <Text variant="status" value={new Date(session.lastUsedAt).toLocaleString()} />
          </div>
          {session.current ? (
            <Text variant="status" textId="settings.thisDevice" />
          ) : (
            <Button variant="secondary" onClick={() => onEndSession(session.id)}>
              <Text variant="action" textId="settings.endSession" />
            </Button>
          )}
        </ListItem>
      ))}
    </ul>
  );
};
