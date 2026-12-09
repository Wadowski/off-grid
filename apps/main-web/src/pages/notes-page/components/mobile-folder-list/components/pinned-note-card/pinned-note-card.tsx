// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NoteTitle } from "../note-title/note-title.js";
import { MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { ChecklistProgressPill } from "../checklist-progress-pill/checklist-progress-pill.js";
import {
  pinnedNoteCardFooterStyle,
  pinnedNoteCardStyle,
  pinnedNoteCardTitleStyle,
} from "./styles.js";
import type { PinnedNoteCardProps } from "./types.js";

export const PinnedNoteCard = ({ owner, folder, note }: PinnedNoteCardProps) => {
  const { i18n } = useTranslation();
  return (
    <Link
      to={toNotesPath({ owner, folder, noteId: note.id })}
      style={pinnedNoteCardStyle}
      data-testid={`pinned-note-card-${note.id}`}
    >
      <div style={pinnedNoteCardTitleStyle}>
        <NoteTitle title={note.title} />
        <MaterialIcon name="push_pin" size="16px" color={cssVar("color-accent")} />
      </div>
      <Text variant="caption" value={note.excerpt} />
      {note.totalTodoCount > 0 ? (
        <ChecklistProgressPill
          openTodoCount={note.openTodoCount}
          totalTodoCount={note.totalTodoCount}
        />
      ) : null}
      <div style={pinnedNoteCardFooterStyle}>
        <Text variant="caption" value={toShortDate(note.updatedAt, i18n.language)} />
        {note.shared ? <Text variant="caption" textId="notes.mobile.shared" /> : null}
      </div>
    </Link>
  );
};
