// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toNoteCardValues } from "../../../../../../notes/to-note-card-values.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { NoteSummaryCard } from "../../../note-summary-card/note-summary-card.js";
import { toNoteRowTestIds } from "./to-note-row-test-ids.js";
import type { NoteRowProps } from "./types.js";

export const NoteRow = ({ owner, folder, note }: NoteRowProps) => {
  const { i18n } = useTranslation();
  const values = toNoteCardValues(note);
  return (
    <NoteSummaryCard
      testIds={toNoteRowTestIds(note.id)}
      to={toNotesPath({ owner, folder, noteId: note.id })}
      selected={false}
      label={null}
      timeLabel={toShortDate(note.updatedAt, i18n.language)}
      title={note.title}
      untitled={values.untitled}
      excerpt={note.excerpt}
      pinned={values.pinned}
      progress={values.progress}
      progressTextId="notes.mobile.todoProgress"
      tags={note.tags}
      shared={values.shared}
      actions={
        <NoteItemActions
          note={note}
          owner={owner}
          folder={folder}
          isOpen={false}
          includeTodo
          triggerTestId={`note-item-actions-${note.id}`}
        />
      }
    />
  );
};
