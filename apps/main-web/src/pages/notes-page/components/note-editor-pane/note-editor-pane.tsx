// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { SHARED_OWNER } from "../../../../notes/constants.js";
import { notesPaneStyle } from "../../styles.js";
import { SharedNoteReader } from "../shared-note-reader/shared-note-reader.js";
import type { NoteEditorPaneProps } from "./types.js";

export const NoteEditorPane = ({ owner, folder, noteId }: NoteEditorPaneProps) => {
  const { t } = useTranslation();
  return (
    <div
      role="region"
      style={notesPaneStyle}
      aria-label={t("notes.editor.label")}
      data-testid="note-editor-pane"
      data-note-id={noteId ?? undefined}
    >
      {noteId === null ? <Text variant="caption" textId="notes.editor.empty" /> : null}
      {noteId !== null && owner === SHARED_OWNER ? (
        <SharedNoteReader sharerId={folder} noteId={noteId} />
      ) : null}
    </div>
  );
};
