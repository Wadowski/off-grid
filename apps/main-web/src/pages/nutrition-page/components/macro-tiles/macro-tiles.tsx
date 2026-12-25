// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NutrientTile, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { NutritionAmountText } from "../nutrition-amount/nutrition-amount.js";
import { macroTilesStyle } from "./styles.js";
import type { MacroTilesProps } from "./types.js";

export const MacroTiles = ({ tiles, period, wide }: MacroTilesProps) => {
  const { t } = useTranslation();
  const marked = (text: string | undefined, partial: boolean) =>
    text === undefined ? t("food.nutrition.unknown") : `${text}${partial ? "*" : ""}`;

  return (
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
                      <Text
                        variant="status"
                        element="span"
                        textId="food.nutrition.averageADay"
                        values={{ amount: marked(tile.average.text, tile.average.partial) }}
                      />
                    ),
                  },
                ]
              : []),
            {
              id: "detail",
              content: (
                <Text
                  variant="status"
                  element="span"
                  textId="food.nutrition.detail"
                  values={{
                    name: tile.detailName,
                    amount: marked(tile.detail.text, tile.detail.partial),
                  }}
                />
              ),
            },
          ]}
        />
      ))}
    </div>
  );
};
