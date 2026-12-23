// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { IngredientFormCard } from "../../../../../../forms/ingredient-form/components/ingredient-form-card/ingredient-form-card.js";
import { summaryTagsStyle } from "./styles.js";
import type { SummaryTagsProps } from "./types.js";

export const SummaryTags = ({ titleTextId, names }: SummaryTagsProps) => (
  <IngredientFormCard titleTextId={titleTextId}>
    {names.length === 0 ? (
      <Text variant="body" textId="food.ingredients.summary.none" />
    ) : (
      <div style={summaryTagsStyle}>
        {names.map((name) => (
          <Tag key={name}>
            <Text variant="label" value={name} />
          </Tag>
        ))}
      </div>
    )}
  </IngredientFormCard>
);
