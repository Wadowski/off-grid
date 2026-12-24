// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  cssVar,
  IconTile,
  MaterialIcon,
  MobileListChecklistProgress,
  ProgressBar,
  Tag,
  Text,
} from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { formatTodoDueDate } from "../../../../../../notes/format-todo-due-date.js";
import { toNoteCardValues } from "../../../../../../notes/to-note-card-values.js";
import { toLocalCalendarDay } from "../../../../../../notes/to-local-calendar-day.js";
import { toTodoDueLabel } from "../../../../../../notes/to-todo-due-label.js";
import { toTodoProgress } from "../../../../../../notes/to-todo-progress.js";
import {
  todoNoteCardDueStyle,
  todoNoteCardLabelStyle,
  todoNoteCardMetaStyle,
  todoNoteCardProgressStyle,
  todoNoteCardStyle,
  todoNoteCardTileSize,
  todoNoteCardTitleStyle,
  todoNoteCardTopRowStyle,
} from "./styles.js";
import type { TodoNoteCardProps } from "./types.js";

export const TodoNoteCard = ({ item, label, to, phone, onMarkDone }: TodoNoteCardProps) => {
  const { t, i18n } = useTranslation();
  const values = toNoteCardValues(item);
  const progress = toTodoProgress(item.openTodoCount, item.totalTodoCount);
  const dueLabel = toTodoDueLabel(item.todoDueOn, toLocalCalendarDay(new Date()));
  const dueDate = dueLabel.date === null ? "" : formatTodoDueDate(dueLabel.date, i18n.language);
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
          <IconTile
            size={todoNoteCardTileSize}
            background={cssVar("color-accent-soft")}
            color={cssVar("color-accent")}
          >
            <MaterialIcon name="checklist" size="18px" color="currentColor" />
          </IconTile>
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
        <div style={todoNoteCardDueStyle(dueLabel.kind === "overdue")}>
          <MaterialIcon name="event" size="16px" color="currentColor" />
          {dueLabel.kind === "none" ? (
            <Text variant="caption" textId="notes.todo.due.none" data-testid="todo-note-due" />
          ) : dueLabel.kind === "today" ? (
            <Text variant="caption" textId="notes.todo.due.today" data-testid="todo-note-due" />
          ) : (
            <Text
              variant="caption"
              textId={dueLabel.kind === "overdue" ? "notes.todo.due.overdue" : "notes.todo.due.on"}
              values={{ date: dueDate }}
              data-testid="todo-note-due"
            />
          )}
        </div>
        {phone ? (
          <MobileListChecklistProgress
            labelTextId="notes.mobile.todoProgress"
            progressLabel={t("notes.mobile.todoProgress", {
              done: progress.done,
              total: progress.total,
            })}
            testId="checklist-progress-pill"
            progress={progress}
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
        <Button type="button" variant="secondary" onClick={onMarkDone} data-testid="todo-note-done">
          <Text variant="action" textId="notes.todo.done" />
        </Button>
      </article>
    </li>
  );
};
