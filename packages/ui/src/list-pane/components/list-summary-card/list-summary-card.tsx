// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { TEXT_VARIANT_ELEMENTS } from "../../../constants.js";
import { cssVar } from "../../../css-var.js";
import { IconTile } from "../../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { ProgressBar } from "../../../progress-bar/progress-bar.js";
import { Tag } from "../../../tag/tag.js";
import { textVariantStyles } from "../../../text/styles.js";
import { Text } from "../../../text/text.js";
import {
  listSummaryCardBodyStyle,
  listSummaryCardItemStyle,
  listSummaryCardMetaStyle,
  listSummaryCardMutedStyle,
  listSummaryCardProgressStyle,
  listSummaryCardStyle,
  listSummaryCardTitleRowStyle,
} from "./styles.js";
import type { ListSummaryCardProps } from "./types.js";

const TitleElement = TEXT_VARIANT_ELEMENTS.subheading;

export const ListSummaryCard = ({
  testIds,
  to,
  selected,
  icon,
  title,
  titleContent,
  untitledTextId,
  meta,
  timeLabel,
  progress,
  sharedTextId,
  renderLink,
}: ListSummaryCardProps) => (
  <li style={listSummaryCardItemStyle}>
    {renderLink(to, {
      style: listSummaryCardStyle(selected),
      "aria-current": selected ? "true" : undefined,
      "data-testid": testIds.card,
      children: (
        <>
          <IconTile
            size="2rem"
            background={cssVar("color-accent-soft")}
            color={cssVar("color-primary")}
          >
            <MaterialIcon name={icon} size="1.125rem" color="currentColor" />
          </IconTile>
          <span style={listSummaryCardBodyStyle}>
            <span style={listSummaryCardTitleRowStyle}>
              {titleContent !== undefined ? (
                <TitleElement style={textVariantStyles.subheading} data-testid={testIds.title}>
                  {titleContent}
                </TitleElement>
              ) : title.trim().length === 0 ? (
                <Text variant="subheading" textId={untitledTextId} data-testid={testIds.title} />
              ) : (
                <Text variant="subheading" value={title} data-testid={testIds.title} />
              )}
              <Text
                variant="caption"
                value={timeLabel}
                style={listSummaryCardMutedStyle}
                data-testid={testIds.time}
              />
            </span>
            <span className="og-meta-list" style={listSummaryCardMetaStyle}>
              {meta}
            </span>
            {progress === null ? null : (
              <span style={listSummaryCardProgressStyle} data-testid={testIds.progress}>
                <ProgressBar
                  label={progress.label}
                  percent={(progress.done / progress.total) * 100}
                  tone={progress.done === progress.total ? "good" : "accent"}
                />
                <Text variant="caption" value={progress.label} style={listSummaryCardMutedStyle} />
              </span>
            )}
            {sharedTextId === null ? null : (
              <span>
                <Tag tone="accent" data-testid={testIds.shared}>
                  <Text variant="caption" textId={sharedTextId} />
                </Tag>
              </span>
            )}
          </span>
        </>
      ),
    })}
  </li>
);
