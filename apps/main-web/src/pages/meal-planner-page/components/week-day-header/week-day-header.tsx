// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { EnergyText } from "../energy-text/energy-text.js";
import {
  dayHeaderStyle,
  dayNumberStyle,
  dayTotalStyle,
  todayNumberStyle,
  todayWeekdayStyle,
  weekdayStyle,
} from "./styles.js";
import type { WeekDayHeaderProps } from "./types.js";

export const WeekDayHeader = ({ date, isToday, energy }: WeekDayHeaderProps) => (
  <div style={dayHeaderStyle} aria-current={isToday ? "date" : undefined}>
    <Text
      variant="caption"
      element="span"
      style={isToday ? todayWeekdayStyle : weekdayStyle}
      value={formatPlanDate(date, { weekday: "short" })}
    />
    <Text
      variant="body"
      element="span"
      style={isToday ? todayNumberStyle : dayNumberStyle}
      value={formatPlanDate(date, { day: "numeric" })}
    />
    {isToday ? (
      <VisuallyHidden>
        <Text variant="caption" element="span" textId="food.planner.today" />
      </VisuallyHidden>
    ) : null}
    {energy === undefined ? (
      <Text
        variant="caption"
        element="span"
        style={dayTotalStyle}
        value="—"
        data-testid={`planner-day-total-${date}`}
      />
    ) : (
      <EnergyText
        amount={energy.amount}
        partial={energy.partial}
        style={dayTotalStyle}
        testId={`planner-day-total-${date}`}
      />
    )}
  </div>
);
