// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text, TextField } from "@offgrid/ui";
import { useState } from "react";
import { createFoodCategory } from "../../../../food/food-api.js";
import { toCategoryErrorTextId } from "../../../../food/to-category-error-text-id.js";
import type { IngredientErrorTextId } from "../../../../food/types.js";
import { categoryAddRowStyle } from "./styles.js";
import type { CategoryAddRowProps } from "./types.js";

export const CategoryAddRow = ({ onAdded, onCancel }: CategoryAddRowProps) => {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<IngredientErrorTextId | undefined>(undefined);

  const handleAdd = async () => {
    const trimmed = name.trim();
    if (trimmed === "") {
      setError("food.ingredients.errors.categoryInvalid");
      return;
    }
    setSaving(true);
    try {
      onAdded(await createFoodCategory(trimmed));
    } catch (failure) {
      setError(toCategoryErrorTextId(failure));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={categoryAddRowStyle}>
      <TextField
        data-testid="category-add-input"
        label={<Text variant="label" textId="food.ingredients.form.newCategoryName" />}
        value={name}
        maxLength={60}
        onChange={(event) => setName(event.target.value)}
        error={error === undefined ? undefined : <Text variant="error" textId={error} />}
      />
      <div style={categoryAddRowStyle}>
        <Button
          type="button"
          data-testid="category-add-submit"
          state={saving ? "loading" : "idle"}
          onClick={() => void handleAdd()}
        >
          <Text variant="action" textId="food.ingredients.form.addCategorySubmit" />
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} data-testid="category-add-cancel">
          <Text variant="action" textId="food.ingredients.form.cancelAddCategory" />
        </Button>
      </div>
    </div>
  );
};
