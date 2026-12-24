// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Tag, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { ingredientPath } from "../../../../food/ingredient-path.js";
import { toIngredientRowValues } from "../../../../food/to-ingredient-row-values.js";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../food/unit-choice-text-ids.js";
import {
  ingredientRowContentStyle,
  ingredientRowMetaStyle,
  ingredientRowNameStyle,
  ingredientRowTagsStyle,
  ingredientRowTextStyle,
} from "./styles.js";
import type { IngredientRowProps } from "./types.js";

export const IngredientRow = ({
  ingredient,
  categories,
  allergens,
  onSelect,
}: IngredientRowProps) => {
  const values = toIngredientRowValues(ingredient, categories, allergens);
  const content = (
    <span style={ingredientRowContentStyle}>
      <span style={ingredientRowTextStyle}>
        <Text
          variant="body"
          element="span"
          value={ingredient.name}
          style={ingredientRowNameStyle}
        />
        <span style={ingredientRowMetaStyle}>
          <Text variant="status" element="span" value={values.categoryName ?? ""} />
          {values.energy === undefined ? null : (
            <>
              <Text variant="status" element="span" value=" · " />
              <Text
                variant="status"
                element="span"
                textId={UNIT_CHOICE_TEXT_IDS[values.unitChoice].energyPer}
                values={{ amount: values.energy }}
              />
            </>
          )}
        </span>
      </span>
      <span style={ingredientRowTagsStyle}>
        {values.allergenNames.map((name) => (
          <Tag key={name} tone="warn">
            <Text variant="caption" value={name} />
          </Tag>
        ))}
      </span>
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
      to={ingredientPath(ingredient.id)}
      variant="ghost"
      fullWidth
      align="start"
      data-testid={`ingredient-row-${ingredient.id}`}
    >
      {content}
    </Button>
  );
};
