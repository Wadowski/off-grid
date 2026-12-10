// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { SHARED_OWNER } from "../../../../notes/constants.js";
import { SharedNoteReader } from "../shared-note-reader/shared-note-reader.js";
import { NoteEditorContent } from "./components/note-editor-content/note-editor-content.js";
import { notesEditorPaneStyle } from "./styles.js";
import type { NoteEditorPaneProps } from "./types.js";

export const NoteEditorPane = ({ selection, phone = false }: NoteEditorPaneProps) => {
  const { t } = useTranslation();
  if (selection.noteId !== null && selection.owner === SHARED_OWNER) {
    return (
      <div
        role="region"
        style={notesEditorPaneStyle}
        aria-label={t("notes.editor.label")}
        data-testid="note-editor-pane"
        data-note-id={selection.noteId}
      >
        <SharedNoteReader sharerId={selection.folder} noteId={selection.noteId} />
      </div>
    );
  }
  return (
    <div
      role="region"
      style={notesEditorPaneStyle}
      aria-label={t("notes.editor.label")}
      data-testid="note-editor-pane"
      data-note-id={selection.noteId ?? undefined}
    >
      {selection.noteId === null ? (
        <Text variant="caption" textId="notes.editor.empty" />
      ) : (
        <NoteEditorContent
          key={selection.noteId}
          noteId={selection.noteId}
          owner={selection.owner}
          folder={selection.folder}
          phone={phone}
        />
      )}
    </div>
  );
};
