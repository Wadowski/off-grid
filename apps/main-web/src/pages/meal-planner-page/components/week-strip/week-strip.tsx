// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { formatWeekdayDay } from "../../../../food/format-weekday-day.js";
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
              day: formatWeekdayDay(date, "long"),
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
              <Text
                variant="body"
                element="span"
                style={highlighted ? todayStripNumberStyle : stripNumberStyle}
                value={formatPlanDate(date, { day: "numeric" })}
              />
              <span style={count > 0 ? stripDotStyle : noStripDotStyle} />
            </span>
          </Button>
        );
      })}
    </div>
  );
};
