// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { IngredientFormSaveStatusProps } from "./types.js";

export const IngredientFormSaveStatus = ({
  status,
  errorTextId,
}: IngredientFormSaveStatusProps) => (
  <div role="status" data-testid="ingredient-form-status">
    {status === "failed" && errorTextId !== undefined ? (
      <Text variant="error" textId={errorTextId} />
    ) : null}
  </div>
);
