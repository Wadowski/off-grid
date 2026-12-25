// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text, TextField, VisuallyHidden, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useItemAddField } from "../../../../../../lists/suggestions/use-item-add-field.js";
import { ListMentionPicker } from "../../../../../../mentions/components/list-mention-picker/list-mention-picker.js";
import { ListItemSuggestions } from "../../../list-item-suggestions/list-item-suggestions.js";
import { listItemAddFieldStyle } from "./styles.js";
import type { ListItemAddFieldProps } from "./types.js";

export const ListItemAddField = (props: ListItemAddFieldProps) => {
  const { t } = useTranslation();
  const { isTooLong, inputProps, picker, mentionPicker, handleBlur } = useItemAddField(props);

  return (
    <div style={listItemAddFieldStyle} onBlur={handleBlur}>
      <TextField
        data-testid="list-item-add-field"
        label={
          <VisuallyHidden>
            <Text variant="label" textId="lists.items.addLabel" />
          </VisuallyHidden>
        }
        leading={<MaterialIcon name="add" size="1.25rem" color={cssVar("color-primary")} />}
        placeholder={t("lists.items.addLabel")}
        error={isTooLong ? <Text variant="error" textId="lists.items.addTooLong" /> : undefined}
        {...inputProps}
      />
      <ListItemSuggestions {...picker} placement="desktop" />
      <ListMentionPicker {...mentionPicker} anchor="field" placement="desktop" />
    </div>
  );
};
