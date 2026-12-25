// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { useState, type KeyboardEvent } from "react";
import { useListMentionables } from "../../../../../../lists/mentions/use-list-mentionables.js";
import { ListMentionPicker } from "../../../../../../mentions/components/list-mention-picker/list-mention-picker.js";
import { useMentionInput } from "../../../../../../mentions/use-mention-input.js";
import { listItemTextEditorStyle } from "./styles.js";
import type { ListItemTextEditorProps } from "./types.js";

export const ListItemTextEditor = ({
  listId,
  placement,
  initialText,
  onSave,
  onCancel,
}: ListItemTextEditorProps) => {
  const [text, setText] = useState(initialText);
  const mentionables = useListMentionables(listId);
  const mention = useMentionInput({ value: text, onChange: setText, mentionables });

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (mention.handleKeyDown(event)) {
      return;
    }
    if (event.key === "Escape") {
      onCancel();
    }
    if (event.key === "Enter" && text.trim().length > 0) {
      onSave(text);
    }
  };

  return (
    <div style={listItemTextEditorStyle}>
      <TextField
        {...mention.inputProps}
        data-testid="list-item-text-editor"
        autoFocus
        label={<Text variant="label" textId="lists.items.editLabel" />}
        value={text}
        onKeyDown={handleKeyDown}
      />
      <ListMentionPicker
        {...mention.picker}
        anchor={placement === "phone" ? "flow" : "field"}
        placement={placement}
      />
    </div>
  );
};
