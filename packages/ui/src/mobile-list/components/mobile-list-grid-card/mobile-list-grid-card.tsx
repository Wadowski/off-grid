// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { MobileListItemFrame } from "../mobile-list-item-frame/mobile-list-item-frame.js";
import { MobileListTitle } from "../mobile-list-title/mobile-list-title.js";
import { mobileListGridCardFooterStyle, mobileListGridCardStyle } from "./styles.js";
import type { MobileListGridCardProps } from "./types.js";

export const MobileListGridCard = ({
  labels,
  testId,
  to,
  title,
  excerpt,
  progress,
  dateLabel,
  shared,
  pinned = false,
  actions,
  renderLink,
}: MobileListGridCardProps) => (
  <MobileListItemFrame actions={actions}>
    {renderLink(to, {
      style: mobileListGridCardStyle,
      "data-testid": testId,
      children: (
        <>
          <MobileListTitle title={title} untitledTextId={labels.untitled} />
          <Text variant="caption" value={excerpt} />
          {progress}
          <div style={mobileListGridCardFooterStyle}>
            <Text variant="caption" value={dateLabel} />
            {pinned ? <MaterialIcon name="push_pin" size="16px" color="currentColor" /> : null}
            {shared ? <MaterialIcon name="group" size="16px" color="currentColor" /> : null}
          </div>
        </>
      ),
    })}
  </MobileListItemFrame>
);
