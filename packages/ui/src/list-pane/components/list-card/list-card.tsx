// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { IconTile } from "../../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { ProgressBar } from "../../../progress-bar/progress-bar.js";
import { Tag } from "../../../tag/tag.js";
import { Text } from "../../../text/text.js";
import {
  listCardActionsStyle,
  listCardBodyStyle,
  listCardExcerptStyle,
  listCardItemStyle,
  listCardMetaStyle,
  listCardProgressStyle,
  listCardStyle,
  listCardTileSize,
  listCardTimeStyle,
  listCardTitleRowStyle,
} from "./styles.js";
import type { ListCardProps } from "./types.js";

export const ListCard = ({
  labels,
  testIds,
  to,
  selected,
  label,
  timeLabel,
  title,
  untitled,
  excerpt,
  pinned,
  progress,
  tags,
  shared,
  badges,
  actions,
  renderLink,
}: ListCardProps) => (
  <li style={listCardItemStyle}>
    {renderLink(to, {
      style: listCardStyle(selected),
      "aria-current": selected ? "true" : undefined,
      "data-testid": testIds.card,
      children: (
        <>
          <IconTile
            size={listCardTileSize}
            background={cssVar("color-accent-soft")}
            color={cssVar("color-accent")}
          >
            <MaterialIcon
              name={pinned ? "push_pin" : "description"}
              size="18px"
              color="currentColor"
            />
          </IconTile>
          <div style={listCardBodyStyle}>
            <div style={listCardTitleRowStyle}>
              {untitled ? (
                <Text variant="subheading" textId={labels.untitled} data-testid={testIds.title} />
              ) : (
                <Text variant="subheading" value={title} data-testid={testIds.title} />
              )}
            </div>
            <Text
              variant="caption"
              value={excerpt}
              style={listCardExcerptStyle}
              data-testid={testIds.excerpt}
            />
            <div style={listCardMetaStyle}>
              {label === null ? (
                <Text variant="caption" textId={labels.fallbackLabel} data-testid={testIds.label} />
              ) : (
                <Text variant="caption" value={label} data-testid={testIds.label} />
              )}
              <Text
                variant="caption"
                value={timeLabel}
                style={listCardTimeStyle}
                data-testid={testIds.time}
              />
            </div>
            {progress === null ? null : (
              <div style={listCardProgressStyle} data-testid={testIds.progress}>
                <Text
                  variant="caption"
                  textId={labels.progress}
                  values={{ done: progress.done, total: progress.total }}
                />
                <ProgressBar
                  label={progress.label}
                  percent={(progress.done / progress.total) * 100}
                  tone={progress.done === progress.total ? "good" : "accent"}
                />
              </div>
            )}
            <div style={listCardMetaStyle}>
              {badges}
              {tags.map((tag) => (
                <Tag key={tag} data-testid={testIds.tags}>
                  <Text variant="caption" value={`#${tag}`} />
                </Tag>
              ))}
              {shared ? (
                <Tag tone="accent" data-testid={testIds.shared}>
                  <Text variant="caption" textId={labels.shared} />
                </Tag>
              ) : null}
            </div>
          </div>
        </>
      ),
    })}
    <div style={listCardActionsStyle}>{actions}</div>
  </li>
);
