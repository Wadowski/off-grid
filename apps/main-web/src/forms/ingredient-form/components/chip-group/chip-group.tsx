// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FilterChip, Text } from "@offgrid/ui";
import { useId } from "react";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { IngredientFormCard } from "../ingredient-form-card/ingredient-form-card.js";
import { chipListStyle } from "./styles.js";
import type { ChipGroupProps } from "./types.js";

export const ChipGroup = ({
  headingTextId,
  items,
  selectedCodes,
  onToggle,
  testIdPrefix,
}: ChipGroupProps) => {
  const headingId = useId();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  return (
    <IngredientFormCard titleTextId={headingTextId} headingId={headingId}>
      <div role="group" aria-labelledby={headingId} style={chipListStyle}>
        {items.map((item) => (
          <FilterChip
            key={item.code}
            data-testid={`${testIdPrefix}-${item.code}`}
            size={phone ? "large" : "medium"}
            showCheck
            selected={selectedCodes.includes(item.code)}
            onToggle={() => onToggle(item.code)}
            label={<Text variant="label" value={item.name} />}
          />
        ))}
      </div>
    </IngredientFormCard>
  );
};
