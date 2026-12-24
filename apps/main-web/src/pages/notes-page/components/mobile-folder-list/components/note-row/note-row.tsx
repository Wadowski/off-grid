// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListCard } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link, useOutletContext } from "react-router-dom";
import { PERSONAL_OWNER } from "../../../../../../notes/constants.js";
import { toNoteCardLabel } from "../../../../../../notes/to-note-card-label.js";
import type { NotesOutletContext } from "../../../../../../notes/types.js";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toNoteCardValues } from "../../../../../../notes/to-note-card-values.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { NOTE_ROW_LABELS } from "./constants.js";
import { toNoteRowTestIds } from "./to-note-row-test-ids.js";
import type { NoteRowProps } from "./types.js";

export const NoteRow = ({ owner, folder, note }: NoteRowProps) => {
  const { t, i18n } = useTranslation();
  const { rail, families } = useOutletContext<NotesOutletContext>();
  const values = toNoteCardValues(note);
  const progress =
    values.progress === null
      ? null
      : { ...values.progress, label: t("notes.mobile.todoProgress", values.progress) };
  const label = toNoteCardLabel(
    note,
    rail.owners[note.ownerFamilyId ?? PERSONAL_OWNER]?.folders ?? [],
    families,
  );
  return (
    <ListCard
      labels={NOTE_ROW_LABELS}
      testIds={toNoteRowTestIds(note.id)}
      to={toNotesPath({ owner, folder, noteId: note.id })}
      selected={false}
      label={label}
      timeLabel={toShortDate(note.updatedAt, i18n.language)}
      title={note.title}
      untitled={values.untitled}
      excerpt={note.excerpt}
      pinned={values.pinned}
      progress={progress}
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
      renderLink={(to, linkProps) => <Link to={to} {...linkProps} />}
    />
  );
};
