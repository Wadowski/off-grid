// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileListChecklistProgress, MobileListPinnedCard } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toTodoProgress } from "../../../../../../notes/to-todo-progress.js";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { renderMobileListLink } from "../../../../render-mobile-list-link.js";
import type { PinnedNoteCardProps } from "./types.js";

export const PinnedNoteCard = ({ owner, folder, note }: PinnedNoteCardProps) => {
  const { i18n, t } = useTranslation();
  const checklist = toTodoProgress(note.openTodoCount, note.totalTodoCount);
  return (
    <MobileListPinnedCard
      labels={{ untitled: "notes.mobile.untitled", shared: "notes.mobile.shared" }}
      testId={`pinned-note-card-${note.id}`}
      to={toNotesPath({ owner, folder, noteId: note.id })}
      title={note.title}
      excerpt={note.excerpt}
      progress={
        note.totalTodoCount > 0 ? (
          <MobileListChecklistProgress
            labelTextId="notes.mobile.todoProgress"
            progressLabel={t("notes.mobile.todoProgress", {
              done: checklist.done,
              total: checklist.total,
            })}
            testId="checklist-progress-pill"
            progress={checklist}
          />
        ) : null
      }
      dateLabel={toShortDate(note.updatedAt, i18n.language)}
      shared={note.shared}
      renderLink={renderMobileListLink}
      actions={
        <NoteItemActions
          note={note}
          owner={owner}
          folder={folder}
          isOpen={false}
          includeTodo
          triggerTestId={`pinned-actions-${note.id}`}
        />
      }
    />
  );
};
