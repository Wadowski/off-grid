// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { ProgressBar } from "../../../progress-bar/progress-bar.js";
import { Tag } from "../../../tag/tag.js";
import { Text } from "../../../text/text.js";
import {
  listCardAccentStyle,
  listCardActionsStyle,
  listCardExcerptStyle,
  listCardItemStyle,
  listCardLabelStyle,
  listCardMetaStyle,
  listCardProgressStyle,
  listCardStyle,
  listCardTimeStyle,
  listCardTopRowStyle,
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
          {selected ? <span aria-hidden="true" style={listCardAccentStyle} /> : null}
          <div style={listCardTopRowStyle}>
            <span style={listCardLabelStyle}>
              {pinned ? (
                <MaterialIcon name="push_pin" size="14px" color={cssVar("color-muted")} />
              ) : null}
              {label === null ? (
                <Text variant="caption" textId={labels.fallbackLabel} data-testid={testIds.label} />
              ) : (
                <Text variant="caption" value={label} data-testid={testIds.label} />
              )}
            </span>
            <Text
              variant="caption"
              value={timeLabel}
              style={listCardTimeStyle}
              data-testid={testIds.time}
            />
          </div>
          {untitled ? (
            <Text variant="subheading" textId={labels.untitled} data-testid={testIds.title} />
          ) : (
            <Text variant="subheading" value={title} data-testid={testIds.title} />
          )}
          <Text
            variant="body"
            value={excerpt}
            style={listCardExcerptStyle}
            data-testid={testIds.excerpt}
          />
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
        </>
      ),
    })}
    <div style={listCardActionsStyle}>{actions}</div>
  </li>
);
