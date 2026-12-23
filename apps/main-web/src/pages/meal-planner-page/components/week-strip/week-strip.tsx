// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import {
  noStripDotStyle,
  selectedStripDayStyle,
  stripDayStyle,
  stripDotStyle,
  stripNumberStyle,
  stripStyle,
  stripWeekdayStyle,
  todayStripNumberStyle,
} from "./styles.js";
import type { WeekStripProps } from "./types.js";

export const WeekStrip = ({ days, selected, today, itemsOn, onSelect }: WeekStripProps) => {
  const { t } = useTranslation();

  return (
    <div style={stripStyle}>
      {days.map((date) => {
        const count = itemsOn(date).length;
        const isSelected = date === selected;
        const highlighted = date === today && !isSelected;
        return (
          <Button
            key={date}
            variant={isSelected ? "primary" : "ghost"}
            size="small"
            aria-pressed={isSelected}
            aria-current={date === today ? "date" : undefined}
            aria-label={t("food.planner.mealCount", {
              day: formatPlanDate(date, { weekday: "long", day: "numeric" }),
              count,
            })}
            data-testid={`planner-day-${date}`}
            onClick={() => onSelect(date)}
          >
            <span style={isSelected ? selectedStripDayStyle : stripDayStyle}>
              <Text
                variant="caption"
                element="span"
                style={stripWeekdayStyle}
                value={formatPlanDate(date, { weekday: "short" })}
              />
              <span style={highlighted ? todayStripNumberStyle : stripNumberStyle}>
                {formatPlanDate(date, { day: "numeric" })}
              </span>
              <span style={count > 0 ? stripDotStyle : noStripDotStyle} />
            </span>
          </Button>
        );
      })}
    </div>
  );
};
