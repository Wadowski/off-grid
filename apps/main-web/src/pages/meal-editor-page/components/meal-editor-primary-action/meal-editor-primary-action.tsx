// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import type { MealEditorPrimaryActionProps } from "../../types.js";

export const MealEditorPrimaryAction = ({ editor }: MealEditorPrimaryActionProps) => {
  const disabled = editor.saving || editor.status !== "ready";

  return editor.owned ? (
    <Button
      variant="primary"
      onClick={() => void editor.save()}
      disabled={disabled}
      data-testid="meal-editor-save"
    >
      <Text variant="label" textId="food.mealEditor.save" />
    </Button>
  ) : (
    <Button
      variant="primary"
      onClick={() => void editor.branch()}
      disabled={disabled}
      data-testid="meal-editor-branch"
    >
      <Text variant="label" textId="food.mealEditor.branch" />
    </Button>
  );
};
