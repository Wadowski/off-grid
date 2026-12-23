// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card } from "@offgrid/ui";
import { useRef } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import type { MealIngredientsEditorProps } from "../../types.js";
import { EditorIngredientRow } from "../editor-ingredient-row/editor-ingredient-row.js";
import { IngredientPicker } from "../ingredient-picker/ingredient-picker.js";
import { editorRowsStyle } from "./styles.js";

export const MealIngredientsEditor = ({
  draft,
  owned,
  onChange,
  onAdd,
}: MealIngredientsEditorProps) => {
  const searchRef = useRef<HTMLInputElement>(null);

  return (
    <Card variant="outlined" labelledBy="meal-editor-ingredients-heading">
      <MealCardHeading id="meal-editor-ingredients-heading" textId="food.mealEditor.ingredients" />
      <ul style={editorRowsStyle}>
        {draft.ingredients.map((line, index) => (
          <EditorIngredientRow
            key={`${line.ingredientId}-${index}`}
            index={index}
            name={draft.names.get(line.ingredientId) ?? line.ingredientId}
            line={line}
            owned={owned}
            onChange={(changed) =>
              onChange({
                ingredients: draft.ingredients.map((item, at) => (at === index ? changed : item)),
              })
            }
            onRemove={() => {
              onChange({ ingredients: draft.ingredients.filter((_, at) => at !== index) });
              searchRef.current?.focus();
            }}
          />
        ))}
      </ul>
      {owned ? <IngredientPicker inputRef={searchRef} onAdd={onAdd} /> : null}
    </Card>
  );
};
