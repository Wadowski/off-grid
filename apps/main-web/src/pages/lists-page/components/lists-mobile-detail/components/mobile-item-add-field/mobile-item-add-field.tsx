// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text, TextField, VisuallyHidden } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useItemAddField } from "../../../../../../lists/suggestions/use-item-add-field.js";
import { ListMentionPicker } from "../../../../../../mentions/components/list-mention-picker/list-mention-picker.js";
import { ListItemSuggestions } from "../../../list-item-suggestions/list-item-suggestions.js";
import { addTypedLabelStyle, frameStyle } from "./styles.js";
import type { MobileItemAddFieldProps } from "./types.js";

export const MobileItemAddField = (props: MobileItemAddFieldProps) => {
  const { t } = useTranslation();
  const { text, isTooLong, inputProps, picker, mentionPicker, handleBlur, addTyped } =
    useItemAddField(props);
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const addTypedAndReturnToField = () => {
    containerRef.current?.querySelector("input")?.focus();
    addTyped();
  };

  return (
    <div ref={containerRef} onBlur={handleBlur}>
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
          placeholder={t("lists.items.addLabel")}
          error={isTooLong ? <Text variant="error" textId="lists.items.addTooLong" /> : undefined}
          {...inputProps}
        />
      </div>
      <ListMentionPicker {...mentionPicker} anchor="flow" placement="phone" />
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
