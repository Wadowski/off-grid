// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NoteExcerpt } from "../note-excerpt/note-excerpt.js";
import { NoteTitle } from "../note-title/note-title.js";
import { MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { noteItemActionsSlotStyle, noteItemFrameStyle } from "../../../note-item-actions/styles.js";
import {
  noteRowChipsStyle,
  noteRowDateStyle,
  noteRowMetaStyle,
  noteRowSharedStyle,
  noteRowStyle,
  noteRowTagStyle,
  noteRowTextStyle,
} from "./styles.js";
import type { NoteRowProps } from "./types.js";

const MAX_VISIBLE_TAGS = 2;

export const NoteRow = ({ owner, folder, note }: NoteRowProps) => {
  const { i18n } = useTranslation();
  const path = toNotesPath({ owner, folder, noteId: note.id });
  const visibleTags = note.tags.slice(0, MAX_VISIBLE_TAGS);
  return (
    <div style={noteItemFrameStyle}>
      <Link to={path} style={noteRowStyle} data-testid={`note-row-${note.id}`}>
        <div style={noteRowTextStyle}>
          <div style={noteRowMetaStyle}>
            <NoteTitle title={note.title} />
            <Text
              variant="caption"
              value={toShortDate(note.updatedAt, i18n.language)}
              style={noteRowDateStyle}
              data-testid={`note-date-${note.id}`}
            />
          </div>
          <NoteExcerpt excerpt={note.excerpt} />
          {visibleTags.length === 0 && !note.shared ? null : (
            <div style={noteRowChipsStyle}>
              {visibleTags.map((tag) => (
                <span key={tag} style={noteRowTagStyle}>
                  <Text variant="caption" value={`#${tag}`} />
                </span>
              ))}
              {note.shared ? (
                <span style={noteRowSharedStyle}>
                  <MaterialIcon name="group" size="14px" color="currentColor" />
                </span>
              ) : null}
            </div>
          )}
        </div>
      </Link>
      <div style={noteItemActionsSlotStyle}>
        <NoteItemActions
          note={note}
          owner={owner}
          folder={folder}
          isOpen={false}
          includeTodo
          triggerTestId={`note-item-actions-${note.id}`}
        />
      </div>
    </div>
  );
};
