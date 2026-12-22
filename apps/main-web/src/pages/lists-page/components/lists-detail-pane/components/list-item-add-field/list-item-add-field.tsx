// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { useState, type KeyboardEvent } from "react";
import { LIST_ITEM_TEXT_MAX_LENGTH } from "@offgrid/contracts";
import type { ListItemAddFieldProps } from "./types.js";

export const ListItemAddField = ({ onAdd }: ListItemAddFieldProps) => {
  const [text, setText] = useState("");
  const trimmedLength = text.trim().length;
  const isTooLong = trimmedLength > LIST_ITEM_TEXT_MAX_LENGTH;

  const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setText("");
      return;
    }
    if (event.key !== "Enter" || trimmedLength === 0 || isTooLong) {
      return;
    }
    event.preventDefault();
    if (await onAdd(text)) {
      setText("");
    }
  };

  return (
    <TextField
      data-testid="list-item-add-field"
      label={<Text variant="label" textId="lists.items.addLabel" />}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={(event) => void handleKeyDown(event)}
      error={isTooLong ? <Text variant="error" textId="lists.items.addTooLong" /> : undefined}
    />
  );
};
