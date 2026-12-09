// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NoteTitle } from "../note-title/note-title.js";
import { Text, cssVar, MaterialIcon } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { noteRowMetaStyle, noteRowStyle, noteRowTextStyle } from "./styles.js";
import type { NoteRowProps } from "./types.js";

export const NoteRow = ({ owner, folder, note }: NoteRowProps) => {
  const { i18n } = useTranslation();
  const path = toNotesPath({ owner, folder, noteId: note.id });
  return (
    <Link to={path} style={noteRowStyle} data-testid={`note-row-${note.id}`}>
      <div style={noteRowTextStyle}>
        <div style={noteRowMetaStyle}>
          <NoteTitle title={note.title} />
          <Text variant="caption" value={toShortDate(note.updatedAt, i18n.language)} />
        </div>
        <Text variant="caption" value={note.excerpt} />
        {note.shared ? (
          <MaterialIcon name="group" size="16px" color={cssVar("color-muted")} />
        ) : null}
      </div>
    </Link>
  );
};
