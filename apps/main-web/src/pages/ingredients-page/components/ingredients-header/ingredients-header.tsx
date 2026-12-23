// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { ingredientsHeaderStyle } from "./styles.js";
import type { IngredientsHeaderProps } from "./types.js";

export const IngredientsHeader = ({ showNewButton }: IngredientsHeaderProps) => (
  <div style={ingredientsHeaderStyle}>
    <Text variant="heading" textId="food.ingredients.list.heading" />
    {showNewButton ? (
      <Button as={Link} to="/meals/ingredients/new" data-testid="ingredient-new">
        <MaterialIcon name="add" size="1.125rem" color="currentColor" />
        <Text variant="action" textId="food.ingredients.list.newIngredient" />
      </Button>
    ) : null}
  </div>
);
