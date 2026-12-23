// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Select, Text, TextField } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { DISPLAY_UNIT_LABELS } from "../../../../food/constants.js";
import { toUnitOptions } from "../../../../meals/to-unit-options.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import type { EditorIngredientRowProps } from "../../types.js";
import {
  editorRowCellStyle,
  editorRowNameStyle,
  editorRowStyle,
  editorRowUnitTextStyle,
  phoneEditorRowStyle,
} from "./styles.js";

export const EditorIngredientRow = ({
  index,
  name,
  line,
  owned,
  onChange,
  onRemove,
}: EditorIngredientRowProps) => {
  const { t } = useTranslation();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const unitOptions = toUnitOptions(line.storedUnit);

  return (
    <li
      style={phone ? phoneEditorRowStyle : editorRowStyle}
      data-testid={`meal-editor-ingredient-${index}`}
    >
      <Text variant="body" element="span" style={editorRowNameStyle} value={name} />
      <TextField
        label={<Text variant="label" textId="food.mealEditor.quantityOf" values={{ name }} />}
        hideLabel
        type="number"
        step="any"
        value={line.quantity}
        disabled={!owned}
        onChange={(event) => onChange({ ...line, quantity: event.target.value })}
        data-testid={`meal-editor-quantity-${index}`}
      />
      {unitOptions.length === 1 ? (
        <Text
          variant="body"
          element="span"
          style={editorRowUnitTextStyle}
          value={DISPLAY_UNIT_LABELS[line.unitCode]}
        />
      ) : (
        <span style={editorRowCellStyle}>
          <Select
            labelTextId="food.mealEditor.unitFor"
            labelValues={{ name }}
            options={unitOptions}
            value={line.unitCode}
            disabled={!owned}
            onChange={(event) => {
              const chosen = unitOptions.find((option) => option.value === event.target.value);
              if (chosen !== undefined) {
                onChange({ ...line, unitCode: chosen.value });
              }
            }}
            data-testid={`meal-editor-unit-${index}`}
          />
        </span>
      )}
      {owned ? (
        <Button
          variant="ghost"
          size={phone ? "icon" : "small"}
          aria-label={t("food.mealEditor.removeIngredient", { name })}
          onClick={onRemove}
          data-testid={`meal-editor-remove-ingredient-${index}`}
        >
          <MaterialIcon name="close" size="1.25rem" color="currentColor" />
        </Button>
      ) : null}
    </li>
  );
};
