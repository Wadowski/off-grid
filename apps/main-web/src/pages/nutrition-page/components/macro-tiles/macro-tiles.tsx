// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NutrientTile, Text } from "@offgrid/ui";
import { NutritionAmountText } from "../nutrition-amount/nutrition-amount.js";
import { macroTilesStyle } from "./styles.js";
import type { MacroTilesProps } from "./types.js";

export const MacroTiles = ({ tiles, period, wide }: MacroTilesProps) => (
  <div style={macroTilesStyle(wide)}>
    {tiles.map((tile) => (
      <NutrientTile
        key={tile.code}
        testId={`nutrition-tile-${tile.code}`}
        label={<Text variant="status" element="span" value={tile.name} />}
        value={<NutritionAmountText amount={tile.total} />}
        details={[
          ...(period === "week" && tile.average.text !== undefined
            ? [
                {
                  id: "average",
                  content: (
                    <>
                      <NutritionAmountText amount={tile.average} />{" "}
                      <Text variant="status" element="span" textId="food.nutrition.averageADay" />
                    </>
                  ),
                },
              ]
            : []),
          {
            id: "detail",
            content: (
              <>
                <Text
                  variant="status"
                  element="span"
                  textId="food.nutrition.detailName"
                  values={{ name: tile.detailName }}
                />{" "}
                <NutritionAmountText amount={tile.detail} />
              </>
            ),
          },
        ]}
      />
    ))}
  </div>
);
