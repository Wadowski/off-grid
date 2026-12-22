// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField, VisuallyHidden, cssVar, tokens } from "@offgrid/ui";
import { LIST_ITEM_TEXT_MAX_LENGTH } from "@offgrid/contracts";
import { useState, type CSSProperties, type KeyboardEvent } from "react";
import type { MobileItemAddFieldProps } from "./types.js";

const frameStyle = (focused: boolean): CSSProperties => ({
  borderRadius: tokens.radius.md,
  border: `1.5px solid ${cssVar("color-accent")}`,
  boxShadow: focused
    ? `0 0 0 ${tokens.focusRing.width} color-mix(in srgb, ${cssVar("color-accent")} 25%, transparent)`
    : "none",
});

const labelStyle: CSSProperties = {
  display: "block",
  marginBottom: tokens.space[1],
};

export const MobileItemAddField = ({ onAdd }: MobileItemAddFieldProps) => {
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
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
    <div>
      <div style={labelStyle}>
        <Text variant="label" textId="lists.items.addLabel" />
      </div>
      <div
        style={frameStyle(focused)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <TextField
          data-testid="list-item-add-field"
          label={
            <VisuallyHidden>
              <Text variant="label" textId="lists.items.addLabel" />
            </VisuallyHidden>
          }
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => void handleKeyDown(event)}
          error={isTooLong ? <Text variant="error" textId="lists.items.addTooLong" /> : undefined}
        />
      </div>
    </div>
  );
};
