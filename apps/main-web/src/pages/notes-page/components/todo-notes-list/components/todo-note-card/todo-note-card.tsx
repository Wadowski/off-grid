// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ProgressBar, Tag, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ChecklistProgressPill } from "../../../mobile-folder-list/components/checklist-progress-pill/checklist-progress-pill.js";
import { TodoItemRow } from "../todo-item-row/todo-item-row.js";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { toNoteCardValues } from "../../../../../../notes/to-note-card-values.js";
import { toTodoProgress } from "../../../../../../notes/to-todo-progress.js";
import {
  todoNoteCardItemsStyle,
  todoNoteCardLabelStyle,
  todoNoteCardMetaStyle,
  todoNoteCardProgressStyle,
  todoNoteCardStyle,
  todoNoteCardTitleStyle,
  todoNoteCardTopRowStyle,
} from "./styles.js";
import type { TodoNoteCardProps } from "./types.js";

export const TodoNoteCard = ({ item, label, to, phone, isPending, onTick }: TodoNoteCardProps) => {
  const { t, i18n } = useTranslation();
  const values = toNoteCardValues(item);
  const progress = toTodoProgress(item.openTodoCount, item.totalTodoCount);
  const moreCount = item.openTodoCount - item.openTodoItems.length;
  const timeLabel = formatNoteTimestamp(
    values.updatedAt,
    new Date(),
    i18n.language,
    t("notes.list.yesterday"),
  );

  return (
    <li>
      <article style={todoNoteCardStyle} data-testid="todo-note-card" data-note-id={item.id}>
        <div style={todoNoteCardTopRowStyle}>
          <span style={todoNoteCardLabelStyle}>
            {label === null ? (
              <Text variant="caption" textId="notes.rail.personal" data-testid="todo-note-owner" />
            ) : (
              <Text variant="caption" value={label} data-testid="todo-note-owner" />
            )}
          </span>
          <Text variant="caption" value={timeLabel} data-testid="todo-note-time" />
        </div>
        <Link to={to} style={todoNoteCardTitleStyle} data-testid="todo-note-title">
          {values.untitled ? (
            <Text variant="subheading" textId="notes.list.untitled" />
          ) : (
            <Text variant="subheading" value={item.title} />
          )}
        </Link>
        {phone ? (
          <ChecklistProgressPill
            openTodoCount={item.openTodoCount}
            totalTodoCount={item.totalTodoCount}
          />
        ) : (
          <div style={todoNoteCardProgressStyle} data-testid="todo-note-progress">
            <Text
              variant="caption"
              textId="notes.mobile.todoProgress"
              values={{ done: progress.done, total: progress.total }}
            />
            <ProgressBar
              label={t("notes.mobile.todoProgress", { done: progress.done, total: progress.total })}
              percent={progress.percent}
              tone="accent"
            />
          </div>
        )}
        <ul style={todoNoteCardItemsStyle}>
          {item.openTodoItems.map((openItem) => (
            <TodoItemRow
              key={openItem.index}
              text={openItem.text}
              index={openItem.index}
              pending={isPending(openItem.index)}
              onTick={onTick}
            />
          ))}
        </ul>
        {moreCount > 0 ? (
          <Text
            variant="caption"
            textId="notes.todo.moreItems"
            values={{ count: moreCount }}
            data-testid="todo-note-more"
          />
        ) : null}
        <div style={todoNoteCardMetaStyle}>
          {item.tags.map((tag) => (
            <Tag key={tag}>
              <Text variant="caption" value={`#${tag}`} />
            </Tag>
          ))}
          {values.shared ? (
            <Tag tone="accent">
              <Text variant="caption" textId="notes.list.shared" />
            </Tag>
          ) : null}
        </div>
      </article>
    </li>
  );
};
