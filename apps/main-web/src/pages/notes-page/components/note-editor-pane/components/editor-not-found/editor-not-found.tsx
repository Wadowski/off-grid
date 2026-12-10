// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { editorNotFoundStyle } from "./styles.js";

export const EditorNotFound = () => (
  <div style={editorNotFoundStyle} data-testid="note-editor-not-found">
    <Text variant="caption" textId="notes.editor.notFound" />
  </div>
);
