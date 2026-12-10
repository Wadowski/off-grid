// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { editorErrorStyle } from "./styles.js";
import type { EditorErrorProps } from "./types.js";

export const EditorError = ({ onRetry }: EditorErrorProps) => (
  <div style={editorErrorStyle} data-testid="note-editor-error">
    <Text variant="error" role="alert" textId="notes.editor.loadFailed" />
    <Button type="button" variant="secondary" onClick={onRetry} data-testid="note-editor-retry">
      <Text variant="action" textId="notes.editor.retry" />
    </Button>
  </div>
);
