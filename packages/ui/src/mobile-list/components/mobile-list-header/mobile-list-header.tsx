// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import {
  mobileListActionsStyle,
  mobileListBackRowStyle,
  mobileListBackStyle,
  mobileListHeaderStyle,
  mobileListTitleStyle,
} from "./styles.js";
import type { MobileListHeaderProps } from "./types.js";

export const MobileListHeader = ({
  labels,
  testIds,
  backTo,
  renderLink,
  title,
  subtitle,
  actions,
}: MobileListHeaderProps) => (
  <header style={mobileListHeaderStyle} data-testid={testIds.header}>
    <div style={mobileListBackRowStyle}>
      {renderLink(backTo, {
        style: mobileListBackStyle,
        "data-testid": testIds.back,
        children: (
          <>
            <MaterialIcon name="chevron_left" size="24px" color="currentColor" />
            <Text variant="action" textId={labels.back} />
          </>
        ),
      })}
      <div style={mobileListActionsStyle}>{actions}</div>
    </div>
    <div style={mobileListTitleStyle}>
      {title}
      {subtitle}
    </div>
  </header>
);
