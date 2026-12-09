// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { notesListErrorStyle } from "./styles.js";
import type { NotesListErrorProps } from "./types.js";

export const NotesListError = ({ onRetry }: NotesListErrorProps) => (
  <div style={notesListErrorStyle} data-testid="notes-list-error">
    <Text variant="error" role="alert" textId="notes.list.loadFailed" />
    <Button type="button" variant="secondary" onClick={onRetry} data-testid="notes-list-retry">
      <Text variant="action" textId="notes.list.retry" />
    </Button>
  </div>
);
