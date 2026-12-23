// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { INGREDIENTS_PATH } from "../../../../food/constants.js";
import { formHeaderRowStyle, formHeaderStyle } from "./styles.js";
import type { IngredientFormHeaderProps } from "./types.js";

export const IngredientFormHeader = ({ title, onBack, actions }: IngredientFormHeaderProps) => {
  const handleBack = (event: MouseEvent) => {
    if (onBack !== undefined) {
      event.preventDefault();
      onBack();
    }
  };

  return (
    <div style={formHeaderStyle}>
      <Button
        as={Link}
        to={INGREDIENTS_PATH}
        variant="ghost"
        size="small"
        data-testid="ingredient-back"
        onClick={handleBack}
      >
        <MaterialIcon name="chevron_left" size="1rem" color="currentColor" />
        <Text variant="label" textId="food.ingredients.list.heading" />
      </Button>
      <div style={formHeaderRowStyle}>
        {title}
        {actions}
      </div>
    </div>
  );
};
