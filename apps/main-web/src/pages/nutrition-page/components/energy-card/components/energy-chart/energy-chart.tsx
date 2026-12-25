// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DayBarChart, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatWeekdayDay } from "../../../../../../food/format-weekday-day.js";
import { NutritionAmountText } from "../../../nutrition-amount/nutrition-amount.js";
import { inheritTypeStyle } from "../../../nutrition-amount/styles.js";
import { energyMutedStyle } from "../../styles.js";
import type { EnergyChartProps } from "../../types.js";

export const EnergyChart = ({ bars, wide, onOpenDay }: EnergyChartProps) => {
  const { t } = useTranslation();
  const striped = bars.some((bar) => bar.partial);
  const withoutEnergy = bars.some((bar) => bar.hasMeals && bar.valueText === undefined);

  return (
    <>
      <DayBarChart
        size={wide ? "default" : "compact"}
        onSelect={onOpenDay}
        bars={bars.map((bar) => {
          const label = formatWeekdayDay(bar.date, "short");
          const values = { day: label, energy: bar.valueText ?? "" };
          let accessibleName: string = t("food.nutrition.barNoMeals", values);
          if (bar.hasMeals) {
            accessibleName =
              bar.valueText === undefined
                ? t("food.nutrition.barNoValue", values)
                : t(bar.partial ? "food.nutrition.barPartial" : "food.nutrition.barValue", values);
          }
          return {
            id: bar.date,
            label: <Text variant="caption" element="span" value={label} style={inheritTypeStyle} />,
            valueLabel:
              bar.hasMeals && bar.valueText === undefined ? (
                <Text
                  variant="caption"
                  element="span"
                  textId="food.nutrition.noEnergyMark"
                  style={inheritTypeStyle}
                />
              ) : (
                <>
                  <NutritionAmountText amount={{ text: bar.valueText, partial: false }} />
                  {bar.partial ? <span aria-hidden="true">*</span> : null}
                </>
              ),
            accessibleName,
            ratio: bar.ratio,
            striped: bar.partial,
          };
        })}
      />
      {striped ? (
        <Text variant="caption" textId="food.nutrition.legendStriped" style={energyMutedStyle} />
      ) : null}
      <Text variant="caption" textId="food.nutrition.legendNoMeals" style={energyMutedStyle} />
      {withoutEnergy ? (
        <Text variant="caption" textId="food.nutrition.legendNoEnergy" style={energyMutedStyle} />
      ) : null}
    </>
  );
};
