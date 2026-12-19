// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { MobileListExcerpt } from "../mobile-list-excerpt/mobile-list-excerpt.js";
import { MobileListItemFrame } from "../mobile-list-item-frame/mobile-list-item-frame.js";
import { MobileListTitle } from "../mobile-list-title/mobile-list-title.js";
import {
  mobileListRowChipsStyle,
  mobileListRowDateStyle,
  mobileListRowMetaStyle,
  mobileListRowSharedStyle,
  mobileListRowStyle,
  mobileListRowTagStyle,
  mobileListRowTextStyle,
} from "./styles.js";
import type { MobileListRowProps } from "./types.js";

export const MobileListRow = ({
  labels,
  testIds,
  to,
  title,
  dateLabel,
  excerpt,
  tags,
  shared,
  actions,
  renderLink,
}: MobileListRowProps) => (
  <MobileListItemFrame actions={actions}>
    {renderLink(to, {
      style: mobileListRowStyle,
      "data-testid": testIds.row,
      children: (
        <div style={mobileListRowTextStyle}>
          <div style={mobileListRowMetaStyle}>
            <MobileListTitle title={title} untitledTextId={labels.untitled} />
            <Text
              variant="caption"
              value={dateLabel}
              style={mobileListRowDateStyle}
              data-testid={testIds.date}
            />
          </div>
          <MobileListExcerpt excerpt={excerpt} />
          {tags.length === 0 && !shared ? null : (
            <div style={mobileListRowChipsStyle}>
              {tags.map((tag) => (
                <span key={tag} style={mobileListRowTagStyle}>
                  <Text variant="caption" value={`#${tag}`} />
                </span>
              ))}
              {shared ? (
                <span style={mobileListRowSharedStyle}>
                  <MaterialIcon name="group" size="14px" color="currentColor" />
                </span>
              ) : null}
            </div>
          )}
        </div>
      ),
    })}
  </MobileListItemFrame>
);
