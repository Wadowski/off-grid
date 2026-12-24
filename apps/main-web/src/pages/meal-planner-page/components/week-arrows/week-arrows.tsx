// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { formatWeekRange } from "../../../../food/format-week-range.js";
import { arrowsStyle, rangeStyle, spreadArrowsStyle } from "./styles.js";
import type { WeekArrowsProps } from "./types.js";

export const WeekArrows = ({ from, to, spread, onStep }: WeekArrowsProps) => {
  const size = spread ? "icon" : "icon-small";
  return (
    <div style={spread ? spreadArrowsStyle : arrowsStyle}>
      <Button
        variant="ghost"
        size={size}
        ariaLabelTextId="food.planner.previousWeek"
        onClick={() => onStep(-7)}
      >
        <MaterialIcon name="chevron_left" size="1.25rem" color="currentColor" />
      </Button>
      <Text
        variant="body"
        element="span"
        style={rangeStyle}
        value={formatWeekRange(from, to)}
        aria-live="polite"
      />
      <Button
        variant="ghost"
        size={size}
        ariaLabelTextId="food.planner.nextWeek"
        onClick={() => onStep(7)}
      >
        <MaterialIcon name="chevron_right" size="1.25rem" color="currentColor" />
      </Button>
    </div>
  );
};
