// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { MobileListExcerpt } from "../mobile-list-excerpt/mobile-list-excerpt.js";
import { MobileListItemFrame } from "../mobile-list-item-frame/mobile-list-item-frame.js";
import { MobileListTitle } from "../mobile-list-title/mobile-list-title.js";
import {
  mobileListPinnedCardDateStyle,
  mobileListPinnedCardFooterStyle,
  mobileListPinnedCardSharedStyle,
  mobileListPinnedCardStyle,
  mobileListPinnedCardTitleStyle,
} from "./styles.js";
import type { MobileListPinnedCardProps } from "./types.js";

export const MobileListPinnedCard = ({
  labels,
  testId,
  to,
  title,
  excerpt,
  progress,
  dateLabel,
  shared,
  actions,
  renderLink,
}: MobileListPinnedCardProps) => (
  <MobileListItemFrame actions={actions}>
    {renderLink(to, {
      style: mobileListPinnedCardStyle,
      "data-testid": testId,
      children: (
        <>
          <div style={mobileListPinnedCardTitleStyle}>
            <MobileListTitle title={title} untitledTextId={labels.untitled} />
            <MaterialIcon name="push_pin" size="18px" color={cssVar("color-accent")} />
          </div>
          <MobileListExcerpt excerpt={excerpt} />
          {progress}
          <div style={mobileListPinnedCardFooterStyle}>
            <Text variant="caption" value={dateLabel} style={mobileListPinnedCardDateStyle} />
            {shared ? (
              <span style={mobileListPinnedCardSharedStyle}>
                <MaterialIcon name="group" size="14px" color="currentColor" />
                <Text variant="caption" textId={labels.shared} />
              </span>
            ) : null}
          </div>
        </>
      ),
    })}
  </MobileListItemFrame>
);
