// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { useItemAddField } from "../../../../../../lists/suggestions/use-item-add-field.js";
import { ListItemSuggestions } from "../../../list-item-suggestions/list-item-suggestions.js";
import { listItemAddFieldStyle } from "./styles.js";
import type { ListItemAddFieldProps } from "./types.js";

export const ListItemAddField = (props: ListItemAddFieldProps) => {
  const { isTooLong, inputProps, picker, handleBlur } = useItemAddField(props);

  return (
    <div style={listItemAddFieldStyle} onBlur={handleBlur}>
      <TextField
        data-testid="list-item-add-field"
        label={<Text variant="label" textId="lists.items.addLabel" />}
        error={isTooLong ? <Text variant="error" textId="lists.items.addTooLong" /> : undefined}
        {...inputProps}
      />
      <ListItemSuggestions {...picker} placement="desktop" />
    </div>
  );
};
