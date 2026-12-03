// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { AsyncResourceView } from "../../../../async-resource/async-resource-view/async-resource-view.js";
import { SettingsVersionSkeleton } from "../settings-version-skeleton/settings-version-skeleton.js";
import { versionRowStyle } from "./styles.js";
import { useRunningVersion } from "./use-running-version.js";

export const SettingsVersionRow = () => {
  const { resource, retry } = useRunningVersion();

  return (
    <AsyncResourceView
      resource={resource}
      skeleton={<SettingsVersionSkeleton />}
      errorTextId="settings.versionUnavailable"
      onRetry={retry}
    >
      {(version) => (
        <div style={versionRowStyle} data-testid="settings-version">
          <Text variant="caption" textId="settings.versionLabel" values={{ version }} />
        </div>
      )}
    </AsyncResourceView>
  );
};
