// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileListRow } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { renderMobileListLink } from "../../../../render-mobile-list-link.js";
import type { NoteRowProps } from "./types.js";

const MAX_VISIBLE_TAGS = 2;

export const NoteRow = ({ owner, folder, note }: NoteRowProps) => {
  const { i18n } = useTranslation();
  return (
    <MobileListRow
      labels={{ untitled: "notes.mobile.untitled" }}
      testIds={{ row: `note-row-${note.id}`, date: `note-date-${note.id}` }}
      to={toNotesPath({ owner, folder, noteId: note.id })}
      title={note.title}
      dateLabel={toShortDate(note.updatedAt, i18n.language)}
      excerpt={note.excerpt}
      tags={note.tags.slice(0, MAX_VISIBLE_TAGS)}
      shared={note.shared}
      renderLink={renderMobileListLink}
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
