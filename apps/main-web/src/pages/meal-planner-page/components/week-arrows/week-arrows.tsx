// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { formatWeekRange } from "../../../../food/format-week-range.js";
import { arrowsStyle, rangeStyle, spreadArrowsStyle } from "./styles.js";
import type { WeekArrowsProps } from "./types.js";

export const WeekArrows = ({
  from,
  to,
  spread,
  period = "week",
  touch = spread,
  onStep,
}: WeekArrowsProps) => {
  const size = touch ? "icon" : "icon-small";
  const daily = period === "day";
  const step = daily ? 1 : 7;
  return (
    <div style={spread ? spreadArrowsStyle : arrowsStyle}>
      <Button
        variant="ghost"
        size={size}
        ariaLabelTextId={daily ? "food.nutrition.previousDay" : "food.planner.previousWeek"}
        onClick={() => onStep(-step)}
      >
        <MaterialIcon name="chevron_left" size="1.25rem" color="currentColor" />
      </Button>
      <Text
        variant="body"
        element="span"
        style={rangeStyle}
        value={
          daily
            ? formatPlanDate(from, { weekday: "short", month: "short", day: "numeric" })
            : formatWeekRange(from, to)
        }
        aria-live="polite"
      />
      <Button
        variant="ghost"
        size={size}
        ariaLabelTextId={daily ? "food.nutrition.nextDay" : "food.planner.nextWeek"}
        onClick={() => onStep(step)}
      >
        <MaterialIcon name="chevron_right" size="1.25rem" color="currentColor" />
      </Button>
    </div>
  );
};
