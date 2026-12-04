// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { RouteMotionLink } from "../../route-transitions/route-motion-link/route-motion-link.js";
import { PageColumn } from "../page-column/page-column.js";
import {
  settingsBackLinkStyle,
  settingsSubpageContentStyle,
  settingsSubpageStyle,
} from "./styles.js";
import type { SettingsSubpageProps } from "./types.js";

export const SettingsSubpage = ({ titleTextId, children }: SettingsSubpageProps) => (
  <PageColumn>
    <div style={settingsSubpageStyle}>
      <RouteMotionLink motion="fade" to="/settings" style={settingsBackLinkStyle}>
        <MaterialIcon name="arrow_back" size="18px" color="currentColor" />
        <Text variant="action" textId="settings.back" />
      </RouteMotionLink>
      <Text variant="heading" textId={titleTextId} />
      <div style={settingsSubpageContentStyle}>{children}</div>
    </div>
  </PageColumn>
);
