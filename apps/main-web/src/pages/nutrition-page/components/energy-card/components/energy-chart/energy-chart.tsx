// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DayBarChart, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatWeekdayDay } from "../../../../../../food/format-weekday-day.js";
import { energyMutedStyle } from "../../styles.js";
import type { EnergyChartProps } from "../../types.js";

export const EnergyChart = ({ bars, wide, onOpenDay }: EnergyChartProps) => {
  const { t } = useTranslation();
  const unknown = t("food.nutrition.unknown");

  return (
    <>
      <DayBarChart
        size={wide ? "default" : "compact"}
        onSelect={onOpenDay}
        bars={bars.map((bar) => {
          const label = formatWeekdayDay(bar.date, "short");
          const values = { day: label, energy: bar.valueText ?? unknown };
          let accessibleName: string = t("food.nutrition.barNoMeals", values);
          if (bar.hasMeals) {
            accessibleName =
              bar.valueText === undefined
                ? t("food.nutrition.barNoValue", values)
                : t(bar.partial ? "food.nutrition.barPartial" : "food.nutrition.barValue", values);
          }
          return {
            id: bar.date,
            label,
            valueLabel: `${values.energy}${bar.partial ? "*" : ""}`,
            accessibleName,
            ratio: bar.ratio,
            striped: bar.partial,
          };
        })}
      />
      <Text variant="caption" textId="food.nutrition.legend" style={energyMutedStyle} />
    </>
  );
};
