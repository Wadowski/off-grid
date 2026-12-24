// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Tag, Text } from "@offgrid/ui";
import { Link, useNavigate } from "react-router-dom";
import { ingredientPath } from "../../../../../../food/ingredient-path.js";
import { toIngredientRowValues } from "../../../../../../food/to-ingredient-row-values.js";
import { UNIT_CHOICE_TEXT_IDS } from "../../../../../../food/unit-choice-text-ids.js";
import { NutrientCell } from "../nutrient-cell/nutrient-cell.js";
import {
  ingredientCellStyle,
  ingredientMutedCellStyle,
  ingredientNameCellStyle,
  ingredientNameStyle,
  ingredientRowStyle,
  ingredientTagsStyle,
} from "./styles.js";
import type { IngredientTableRowProps } from "./types.js";

export const IngredientTableRow = ({
  ingredient,
  categories,
  allergens,
  onSelect,
}: IngredientTableRowProps) => {
  const navigate = useNavigate();
  const values = toIngredientRowValues(ingredient, categories, allergens);
  const open = () =>
    onSelect === undefined ? navigate(ingredientPath(ingredient.id)) : onSelect(ingredient);
  const name = (
    <Text variant="body" element="span" value={ingredient.name} style={ingredientNameStyle} />
  );

  return (
    <tr data-testid={`ingredient-row-${ingredient.id}`} style={ingredientRowStyle} onClick={open}>
      <td style={ingredientNameCellStyle}>
        {onSelect === undefined ? (
          <Button
            as={Link}
            to={ingredientPath(ingredient.id)}
            variant="ghost"
            size="small"
            align="start"
            data-testid={`ingredient-link-${ingredient.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            {name}
          </Button>
        ) : (
          name
        )}
      </td>
      <td style={ingredientMutedCellStyle}>
        <Text variant="status" element="span" value={values.categoryName ?? ""} />
      </td>
      <td style={ingredientMutedCellStyle}>
        <Text
          variant="status"
          element="span"
          textId={UNIT_CHOICE_TEXT_IDS[values.unitChoice].per}
        />
      </td>
      <NutrientCell amount={values.energy} />
      <NutrientCell amount={values.protein} unitTextId="food.ingredients.list.grams" />
      <NutrientCell amount={values.carbohydrates} unitTextId="food.ingredients.list.grams" />
      <NutrientCell amount={values.fat} unitTextId="food.ingredients.list.grams" />
      <td style={ingredientCellStyle}>
        <span style={ingredientTagsStyle}>
          {values.allergenNames.map((allergenName) => (
            <Tag key={allergenName} tone="warn">
              <Text variant="caption" value={allergenName} />
            </Tag>
          ))}
        </span>
      </td>
    </tr>
  );
};
