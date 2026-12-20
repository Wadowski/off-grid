// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { useState, type KeyboardEvent } from "react";
import type { ListItemTextEditorProps } from "./types.js";

export const ListItemTextEditor = ({ initialText, onSave, onCancel }: ListItemTextEditorProps) => {
  const [text, setText] = useState(initialText);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      onCancel();
    }
    if (event.key === "Enter" && text.trim().length > 0) {
      onSave(text);
    }
  };

  return (
    <TextField
      data-testid="list-item-text-editor"
      autoFocus
      label={<Text variant="label" textId="lists.items.editLabel" />}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={handleKeyDown}
    />
  );
};
