// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { toDayEnergy } from "../../../../food/to-day-energy.js";
import { PLANNER_FOOD_TYPES } from "../../../../food/constants.js";
import { DaySection } from "../day-section/day-section.js";
import { EnergyText } from "../energy-text/energy-text.js";
import { WeekStrip } from "../week-strip/week-strip.js";
import { daySummaryStyle, daySummaryTotalStyle, dayViewStyle } from "./styles.js";
import type { DayViewProps } from "./types.js";

export const DayView = ({
  days,
  today,
  itemsOn,
  myItemsOn,
  notice,
  selected,
  onSelect,
  ...sectionProps
}: DayViewProps) => {
  const items = itemsOn(selected);
  const energy = toDayEnergy(myItemsOn(selected), sectionProps.energyByItem);

  return (
    <div style={dayViewStyle} data-testid="meal-planner-day">
      <WeekStrip
        days={days}
        selected={selected}
        today={today}
        itemsOn={itemsOn}
        onSelect={onSelect}
      />
      {notice}
      <div style={daySummaryStyle} data-testid="planner-day-summary">
        <Text
          variant="status"
          element="span"
          textId="food.planner.mealCount"
          values={{ day: formatPlanDate(selected, { weekday: "long" }), count: items.length }}
        />
        {energy === undefined ? (
          <Text variant="status" element="span" style={daySummaryTotalStyle} value="—" />
        ) : (
          <EnergyText
            amount={energy.amount}
            partial={energy.partial}
            style={daySummaryTotalStyle}
          />
        )}
      </div>
      {PLANNER_FOOD_TYPES.map((foodType) => (
        <DaySection
          key={foodType}
          date={selected}
          foodType={foodType}
          items={items.filter((item) => item.foodType === foodType)}
          {...sectionProps}
        />
      ))}
    </div>
  );
};
