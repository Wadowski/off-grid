// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, IconTile, MaterialIcon, ProgressBar, Tag, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  noteSummaryCardActionsStyle,
  noteSummaryCardBodyStyle,
  noteSummaryCardExcerptStyle,
  noteSummaryCardItemStyle,
  noteSummaryCardMetaStyle,
  noteSummaryCardProgressStyle,
  noteSummaryCardStyle,
  noteSummaryCardTileSize,
  noteSummaryCardTimeStyle,
  noteSummaryCardTopRowStyle,
} from "./styles.js";
import type { NoteSummaryCardProps } from "./types.js";

export const NoteSummaryCard = ({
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
  progressTextId = "notes.list.progress",
  tags,
  shared,
  actions,
}: NoteSummaryCardProps) => {
  const { t } = useTranslation();
  return (
    <li style={noteSummaryCardItemStyle}>
      <Link
        to={to}
        style={noteSummaryCardStyle(selected)}
        aria-current={selected ? "true" : undefined}
        data-testid={testIds.card}
      >
        <IconTile
          size={noteSummaryCardTileSize}
          background={cssVar("color-accent-soft")}
          color={cssVar("color-accent")}
        >
          <MaterialIcon
            name={pinned ? "push_pin" : "description"}
            size="18px"
            color="currentColor"
          />
        </IconTile>
        <div style={noteSummaryCardBodyStyle}>
          <div style={noteSummaryCardTopRowStyle}>
            {untitled ? (
              <Text variant="subheading" textId="notes.list.untitled" data-testid={testIds.title} />
            ) : (
              <Text variant="subheading" value={title} data-testid={testIds.title} />
            )}
          </div>
          <Text
            variant="caption"
            value={excerpt}
            style={noteSummaryCardExcerptStyle}
            data-testid={testIds.excerpt}
          />
          <div style={noteSummaryCardMetaStyle}>
            {label === null ? (
              <Text variant="caption" textId="notes.rail.personal" data-testid={testIds.label} />
            ) : (
              <Text variant="caption" value={label} data-testid={testIds.label} />
            )}
            <Text
              variant="caption"
              value={timeLabel}
              style={noteSummaryCardTimeStyle}
              data-testid={testIds.time}
            />
          </div>
          {progress === null ? null : (
            <div style={noteSummaryCardProgressStyle} data-testid={testIds.progress}>
              <Text
                variant="caption"
                textId={progressTextId}
                values={{ done: progress.done, total: progress.total }}
              />
              <ProgressBar
                label={t(progressTextId, { done: progress.done, total: progress.total })}
                percent={(progress.done / progress.total) * 100}
                tone={progress.done === progress.total ? "good" : "accent"}
              />
            </div>
          )}
          <div style={noteSummaryCardMetaStyle}>
            {tags.map((tag) => (
              <Tag key={tag} data-testid={testIds.tags}>
                <Text variant="caption" value={`#${tag}`} />
              </Tag>
            ))}
            {shared ? (
              <Tag tone="accent" data-testid={testIds.shared}>
                <Text variant="caption" textId="notes.list.shared" />
              </Tag>
            ) : null}
          </div>
        </div>
      </Link>
      <div style={noteSummaryCardActionsStyle}>{actions}</div>
    </li>
  );
};
