// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, ProgressBar, Tag, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { toNoteCardValues } from "../../../../../../notes/to-note-card-values.js";
import {
  noteCardAccentStyle,
  noteCardActionsStyle,
  noteCardExcerptStyle,
  noteCardItemStyle,
  noteCardLabelStyle,
  noteCardMetaStyle,
  noteCardProgressStyle,
  noteCardStyle,
  noteCardTimeStyle,
  noteCardTopRowStyle,
} from "./styles.js";
import type { NoteCardProps } from "./types.js";

export const NoteCard = ({ item, label, to, owner, folder, selected }: NoteCardProps) => {
  const { t, i18n } = useTranslation();
  const values = toNoteCardValues(item);
  const progressLabel =
    values.progress === null
      ? ""
      : t("notes.list.progress", { done: values.progress.done, total: values.progress.total });
  const timeLabel = formatNoteTimestamp(
    values.updatedAt,
    new Date(),
    i18n.language,
    t("notes.list.yesterday"),
  );

  return (
    <li style={noteCardItemStyle}>
      <Link
        to={to}
        style={noteCardStyle(selected)}
        aria-current={selected ? "true" : undefined}
        data-testid="note-card"
      >
        {selected ? <span aria-hidden="true" style={noteCardAccentStyle} /> : null}
        <div style={noteCardTopRowStyle}>
          <span style={noteCardLabelStyle}>
            {values.pinned ? (
              <MaterialIcon name="push_pin" size="14px" color={cssVar("color-muted")} />
            ) : null}
            {label === null ? (
              <Text variant="caption" textId="notes.rail.personal" data-testid="note-card-label" />
            ) : (
              <Text variant="caption" value={label} data-testid="note-card-label" />
            )}
          </span>
          <Text
            variant="caption"
            value={timeLabel}
            style={noteCardTimeStyle}
            data-testid="note-card-time"
          />
        </div>
        {values.untitled ? (
          <Text variant="subheading" textId="notes.list.untitled" data-testid="note-card-title" />
        ) : (
          <Text variant="subheading" value={item.title} data-testid="note-card-title" />
        )}
        <Text
          variant="body"
          value={item.excerpt}
          style={noteCardExcerptStyle}
          data-testid="note-card-excerpt"
        />
        {values.progress === null ? null : (
          <div style={noteCardProgressStyle} data-testid="note-card-progress">
            <Text
              variant="caption"
              textId="notes.list.progress"
              values={{ done: values.progress.done, total: values.progress.total }}
            />
            <ProgressBar
              label={progressLabel}
              percent={(values.progress.done / values.progress.total) * 100}
              tone={values.progress.done === values.progress.total ? "good" : "accent"}
            />
          </div>
        )}
        <div style={noteCardMetaStyle}>
          {item.tags.map((tag) => (
            <Tag key={tag} data-testid="note-card-tags">
              <Text variant="caption" value={`#${tag}`} />
            </Tag>
          ))}
          {values.shared ? (
            <Tag tone="accent" data-testid="note-card-shared">
              <Text variant="caption" textId="notes.list.shared" />
            </Tag>
          ) : null}
        </div>
      </Link>
      <div style={noteCardActionsStyle}>
        <NoteItemActions
          note={item}
          owner={owner}
          folder={folder}
          isOpen={selected}
          includeTodo={false}
          triggerTestId="note-card-actions-trigger"
        />
      </div>
    </li>
  );
};
