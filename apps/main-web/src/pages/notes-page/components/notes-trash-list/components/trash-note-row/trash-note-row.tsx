// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { trashNoteRowActionsStyle, trashNoteRowStyle } from "./styles.js";
import type { TrashNoteRowProps } from "./types.js";

export const TrashNoteRow = ({ note, busy, onRestore, onPurge }: TrashNoteRowProps) => {
  const { i18n } = useTranslation();
  const deletedLabel = toShortDate(note.deletedAt ?? note.updatedAt, i18n.language);
  return (
    <li style={trashNoteRowStyle} data-testid="trash-note-row">
      {note.title.trim().length === 0 ? (
        <Text variant="subheading" textId="notes.list.untitled" />
      ) : (
        <Text variant="subheading" value={note.title} />
      )}
      <Text variant="caption" textId="notes.trash.deletedOn" values={{ date: deletedLabel }} />
      <div style={trashNoteRowActionsStyle}>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={onRestore}
          data-testid="trash-note-restore"
        >
          <Text variant="action" textId="notes.trash.restore" />
        </Button>
        <Button variant="danger" disabled={busy} onClick={onPurge} data-testid="trash-note-purge">
          <Text variant="action" textId="notes.trash.deleteForGood" />
        </Button>
      </div>
    </li>
  );
};
