// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../food/unit-choice-text-ids.js";
import { unitChoiceOfStoredUnit } from "../../../../food/unit-choice-of-stored-unit.js";
import type { IngredientRowProps } from "./types.js";
import { ingredientRowContentStyle } from "./styles.js";

export const IngredientRow = ({ ingredient, categoryName, onSelect }: IngredientRowProps) => {
  const content = (
    <span style={ingredientRowContentStyle}>
      <Text variant="body" value={ingredient.name} />
      <Text variant="caption" value={categoryName ?? ""} />
      <Text
        variant="caption"
        textId={UNIT_CHOICE_TEXT_IDS[unitChoiceOfStoredUnit(ingredient.unit)].label}
      />
    </span>
  );
  if (onSelect !== undefined) {
    return (
      <Button
        variant="ghost"
        fullWidth
        align="start"
        data-testid={`ingredient-row-${ingredient.id}`}
        onClick={() => onSelect(ingredient)}
      >
        {content}
      </Button>
    );
  }
  return (
    <Button
      as={Link}
      to={`/meals/ingredients/${encodeURIComponent(ingredient.id)}`}
      variant="ghost"
      fullWidth
      align="start"
      data-testid={`ingredient-row-${ingredient.id}`}
    >
      {content}
    </Button>
  );
};
