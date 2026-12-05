// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { actionRowStyle } from "../../forms/shared/styles.js";
import { Button, Text } from "@offgrid/ui";
import { useEffect, useState } from "react";
import { webAuthClient } from "../../api/web-api-client.js";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { SettingsSubpage } from "../../layouts/settings-subpage/settings-subpage.js";
import { DeviceList } from "./components/device-list/device-list.js";
import { DevicesListSkeleton } from "./components/devices-list-skeleton/devices-list-skeleton.js";
import type { DeviceSession } from "./types.js";
import type { AsyncStatus } from "../../async-resource/types.js";

export const SettingsDevicesPage = () => {
  const [sessions, setSessions] = useState<readonly DeviceSession[]>([]);
  const [listStatus, setListStatus] = useState<AsyncStatus>("loading");
  const [confirmingSignOutOthers, setConfirmingSignOutOthers] = useState(false);

  const loadSessions = async () => {
    try {
      const list = await webAuthClient.sessions();
      setSessions(list.sessions);
      setListStatus("ready");
    } catch {
      setListStatus("failed");
    }
  };

  useEffect(() => {
    void loadSessions();
  }, []);

  const retrySessions = () => {
    setListStatus("loading");
    void loadSessions();
  };

  const endSession = async (sessionId: string) => {
    await webAuthClient.endSession(sessionId);
    await loadSessions();
  };

  const signOutOthers = async () => {
    await webAuthClient.signOutOtherSessions();
    setConfirmingSignOutOthers(false);
    await loadSessions();
  };

  return (
    <SettingsSubpage titleTextId="settings.devicesLabel">
      <AsyncResourceView
        resource={toAsyncResource(listStatus, sessions)}
        skeleton={<DevicesListSkeleton />}
        errorTextId="settings.devicesFailed"
        onRetry={retrySessions}
      >
        {(loadedSessions) => {
          const otherSessions = loadedSessions.filter((session) => !session.current);
          return (
            <>
              <DeviceList
                sessions={loadedSessions}
                onEndSession={(sessionId) => void endSession(sessionId)}
              />
              {otherSessions.length === 0 && (
                <Text variant="status" textId="settings.devicesEmpty" />
              )}
              {otherSessions.length > 0 && (
                <div style={actionRowStyle}>
                  {confirmingSignOutOthers ? (
                    <>
                      <Text variant="body" textId="settings.signOutOthersConfirm" />
                      <Button variant="primary" onClick={() => void signOutOthers()}>
                        <Text variant="action" textId="settings.confirmSignOutOthers" />
                      </Button>
                      <Button variant="ghost" onClick={() => setConfirmingSignOutOthers(false)}>
                        <Text variant="action" textId="settings.cancel" />
                      </Button>
                    </>
                  ) : (
                    <Button variant="secondary" onClick={() => setConfirmingSignOutOthers(true)}>
                      <Text variant="action" textId="settings.signOutOthers" />
                    </Button>
                  )}
                </div>
              )}
            </>
          );
        }}
      </AsyncResourceView>
    </SettingsSubpage>
  );
};
