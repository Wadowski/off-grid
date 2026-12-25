// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { formatPlanDate } from "../../../../../../food/format-plan-date.js";
import type { EnergyCardProps } from "../../types.js";

export const EnergyCaption = ({ view, period, date }: EnergyCardProps) => {
  if (period === "day") {
    return (
      <Text
        variant="status"
        element="span"
        textId="food.nutrition.dayTotal"
        values={{ weekday: formatPlanDate(date, { weekday: "long" }) }}
      />
    );
  }
  return view.averageEnergy === undefined ? (
    <Text variant="status" element="span" textId="food.nutrition.weekTotal" />
  ) : (
    <Text
      variant="status"
      element="span"
      textId="food.nutrition.weekCaption"
      values={{ average: view.averageEnergy, count: view.daysWithMeals }}
    />
  );
};
