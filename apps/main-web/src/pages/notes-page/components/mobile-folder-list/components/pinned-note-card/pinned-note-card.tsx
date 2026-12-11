// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NoteExcerpt } from "../note-excerpt/note-excerpt.js";
import { NoteTitle } from "../note-title/note-title.js";
import { MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { noteItemActionsSlotStyle, noteItemFrameStyle } from "../../../note-item-actions/styles.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { ChecklistProgressPill } from "../checklist-progress-pill/checklist-progress-pill.js";
import {
  pinnedNoteCardDateStyle,
  pinnedNoteCardFooterStyle,
  pinnedNoteCardSharedStyle,
  pinnedNoteCardStyle,
  pinnedNoteCardTitleStyle,
} from "./styles.js";
import type { PinnedNoteCardProps } from "./types.js";

export const PinnedNoteCard = ({ owner, folder, note }: PinnedNoteCardProps) => {
  const { i18n } = useTranslation();
  return (
    <div style={noteItemFrameStyle}>
      <Link
        to={toNotesPath({ owner, folder, noteId: note.id })}
        style={pinnedNoteCardStyle}
        data-testid={`pinned-note-card-${note.id}`}
      >
        <div style={pinnedNoteCardTitleStyle}>
          <NoteTitle title={note.title} />
          <MaterialIcon name="push_pin" size="18px" color={cssVar("color-accent")} />
        </div>
        <NoteExcerpt excerpt={note.excerpt} />
        {note.totalTodoCount > 0 ? (
          <ChecklistProgressPill
            openTodoCount={note.openTodoCount}
            totalTodoCount={note.totalTodoCount}
          />
        ) : null}
        <div style={pinnedNoteCardFooterStyle}>
          <Text
            variant="caption"
            value={toShortDate(note.updatedAt, i18n.language)}
            style={pinnedNoteCardDateStyle}
          />
          {note.shared ? (
            <span style={pinnedNoteCardSharedStyle}>
              <MaterialIcon name="group" size="14px" color="currentColor" />
              <Text variant="caption" textId="notes.mobile.shared" />
            </span>
          ) : null}
        </div>
      </Link>
      <div style={noteItemActionsSlotStyle}>
        <NoteItemActions
          note={note}
          owner={owner}
          folder={folder}
          isOpen={false}
          includeTodo
          triggerTestId={`pinned-actions-${note.id}`}
        />
      </div>
    </div>
  );
};
