// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { notesPaneStyle } from "../../styles.js";
import type { NoteEditorPaneProps } from "./types.js";

export const NoteEditorPane = ({ noteId }: NoteEditorPaneProps) => {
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
    </div>
  );
};
