// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { formActionsStyle } from "./styles.js";
import type { IngredientFormActionsProps } from "./types.js";

export const IngredientFormActions = ({
  status,
  onCancel,
  phone,
  archiveAction,
}: IngredientFormActionsProps) => (
  <div style={formActionsStyle(phone)}>
    {archiveAction}
    <Button type="button" variant="secondary" data-testid="ingredient-cancel" onClick={onCancel}>
      <Text variant="action" textId="food.ingredients.form.cancel" />
    </Button>
    <Button
      type="submit"
      data-testid="ingredient-save"
      state={status === "submitting" ? "loading" : "idle"}
    >
      <Text variant="action" textId="food.ingredients.form.save" />
    </Button>
  </div>
);
