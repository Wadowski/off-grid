// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toSharedNotePath } from "../../../../../../notes/to-shared-note-path.js";
import { NoteExcerpt } from "../../../mobile-folder-list/components/note-excerpt/note-excerpt.js";
import { NoteTitle } from "../../../mobile-folder-list/components/note-title/note-title.js";
import { AccessLabel } from "../../../access-label/access-label.js";
import {
  sharedNoteRowDateStyle,
  sharedNoteRowMetaStyle,
  sharedNoteRowStyle,
  sharedNoteRowTextStyle,
} from "./styles.js";
import type { SharedNoteRowProps } from "./types.js";

export const SharedNoteRow = ({ sharerId, note }: SharedNoteRowProps) => {
  const { i18n } = useTranslation();
  return (
    <Link
      to={toSharedNotePath(sharerId, note.id)}
      style={sharedNoteRowStyle}
      data-testid="shared-note-row"
    >
      <div style={sharedNoteRowTextStyle}>
        <div style={sharedNoteRowMetaStyle}>
          <NoteTitle title={note.title} />
          <Text
            variant="caption"
            value={toShortDate(note.updatedAt, i18n.language)}
            style={sharedNoteRowDateStyle}
          />
        </div>
        <NoteExcerpt excerpt={note.excerpt} />
        <AccessLabel canEdit={note.accessType === "edit"} />
      </div>
    </Link>
  );
};
