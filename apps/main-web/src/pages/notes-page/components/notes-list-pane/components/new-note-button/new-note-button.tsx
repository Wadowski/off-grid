// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import type { NewNoteButtonProps } from "./types.js";

export const NewNoteButton = ({ composing, onCompose }: NewNoteButtonProps) => (
  <Button
    variant="primary"
    fullWidth
    state={composing ? "loading" : "idle"}
    onClick={onCompose}
    data-testid="notes-list-new-note"
  >
    <MaterialIcon name="edit_square" size="18px" color="currentColor" />
    <Text variant="action" textId="notes.list.newNote" />
  </Button>
);
