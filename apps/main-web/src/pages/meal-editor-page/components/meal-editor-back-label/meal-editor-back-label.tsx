// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { MealEditorBackLabelProps } from "./types.js";

export const MealEditorBackLabel = ({ phone, mealId, savedTitle }: MealEditorBackLabelProps) => {
  if (!phone && mealId === undefined) {
    return <Text variant="label" textId="food.mealEditor.backToPlanner" />;
  }
  if (!phone && savedTitle !== undefined) {
    return <Text variant="label" value={savedTitle} />;
  }
  return <Text variant="label" textId="food.mealEditor.back" />;
};
