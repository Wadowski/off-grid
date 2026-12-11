// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NoteTitle } from "../note-title/note-title.js";
import { MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { noteItemActionsSlotStyle, noteItemFrameStyle } from "../../../note-item-actions/styles.js";
import { ChecklistProgressPill } from "../checklist-progress-pill/checklist-progress-pill.js";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { noteGridCardFooterStyle, noteGridCardStyle } from "./styles.js";
import type { NoteGridCardProps } from "./types.js";

export const NoteGridCard = ({ owner, folder, note }: NoteGridCardProps) => {
  const { i18n } = useTranslation();
  return (
    <div style={noteItemFrameStyle}>
      <Link
        to={toNotesPath({ owner, folder, noteId: note.id })}
        style={noteGridCardStyle}
        data-testid={`note-grid-card-${note.id}`}
      >
        <NoteTitle title={note.title} />
        <Text variant="caption" value={note.excerpt} />
        {note.totalTodoCount > 0 ? (
          <ChecklistProgressPill
            openTodoCount={note.openTodoCount}
            totalTodoCount={note.totalTodoCount}
          />
        ) : null}
        <div style={noteGridCardFooterStyle}>
          <Text variant="caption" value={toShortDate(note.updatedAt, i18n.language)} />
          {note.shared ? <MaterialIcon name="group" size="16px" color="currentColor" /> : null}
        </div>
      </Link>
      <div style={noteItemActionsSlotStyle}>
        <NoteItemActions
          note={note}
          owner={owner}
          folder={folder}
          isOpen={false}
          includeTodo
          triggerTestId={`note-grid-actions-${note.id}`}
        />
      </div>
    </div>
  );
};
