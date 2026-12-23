// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text, TextField, VisuallyHidden } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useItemAddField } from "../../../../../../lists/suggestions/use-item-add-field.js";
import { ListItemSuggestions } from "../../../list-item-suggestions/list-item-suggestions.js";
import { addTypedLabelStyle, frameStyle, labelStyle } from "./styles.js";
import type { MobileItemAddFieldProps } from "./types.js";

export const MobileItemAddField = (props: MobileItemAddFieldProps) => {
  const { text, isTooLong, inputProps, picker, handleBlur, addTyped } = useItemAddField(props);
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const addTypedAndReturnToField = () => {
    containerRef.current?.querySelector("input")?.focus();
    addTyped();
  };

  return (
    <div ref={containerRef} onBlur={handleBlur}>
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
          error={isTooLong ? <Text variant="error" textId="lists.items.addTooLong" /> : undefined}
          {...inputProps}
        />
      </div>
      <ListItemSuggestions
        {...picker}
        placement="phone"
        action={
          <Button
            variant="secondary"
            size="small"
            fullWidth
            data-testid="list-item-add-typed"
            onPointerDown={(event) => event.preventDefault()}
            onClick={addTypedAndReturnToField}
          >
            <Text
              variant="label"
              style={addTypedLabelStyle}
              textId="lists.items.suggestions.addTyped"
              values={{ text: text.trim() }}
            />
          </Button>
        }
      />
    </div>
  );
};
