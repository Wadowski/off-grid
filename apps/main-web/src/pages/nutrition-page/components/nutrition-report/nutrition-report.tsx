// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { NutritionReportProps } from "../../types.js";
import { EnergyCard } from "../energy-card/energy-card.js";
import { MacroTiles } from "../macro-tiles/macro-tiles.js";
import { MealsCard } from "../meals-card/meals-card.js";
import { MicrosCard } from "../micros-card/micros-card.js";
import { PartialBanner } from "../partial-banner/partial-banner.js";
import { TagCard } from "../tag-card/tag-card.js";
import { reportColumnStyle, reportStyle } from "./styles.js";

export const NutritionReport = (props: NutritionReportProps) => {
  const { view, period, wide } = props;

  return (
    <div style={reportStyle(wide)}>
      <div style={reportColumnStyle}>
        <PartialBanner meals={view.partialMeals} />
        <EnergyCard {...props} />
        <MacroTiles tiles={view.tiles} period={period} wide={wide} />
        {period === "day" ? <MealsCard meals={view.meals} wide={wide} /> : null}
      </div>
      <div style={reportColumnStyle}>
        <MicrosCard micros={view.micros} period={period} />
        <TagCard
          testId="nutrition-allergens"
          headingTextId="food.nutrition.allergens"
          emptyTextId="food.nutrition.noAllergens"
          tags={view.allergens.map((name) => ({
            id: name,
            content: <Text variant="status" element="span" value={name} />,
          }))}
        />
        <TagCard
          testId="nutrition-diet-types"
          headingTextId="food.nutrition.dietTypes"
          emptyTextId="food.nutrition.noDietTypes"
          tags={view.dietTypes.map((dietType) => ({
            id: dietType.name,
            content: (
              <Text
                variant="status"
                element="span"
                textId="food.nutrition.dietCount"
                values={{ diet: dietType.name, fit: dietType.mealCount, count: view.mealCount }}
              />
            ),
          }))}
        />
      </div>
    </div>
  );
};
