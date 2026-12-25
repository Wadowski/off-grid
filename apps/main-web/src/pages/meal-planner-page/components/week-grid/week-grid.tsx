// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_PLAN_DEFAULT_START_TIMES } from "@offgrid/contracts";
import { Text } from "@offgrid/ui";
import { toDayEnergy } from "../../../../food/to-day-energy.js";
import { PLANNER_FOOD_TYPES } from "../../../../food/constants.js";
import type { PlannerViewProps } from "../../types.js";
import { WeekDayHeader } from "../week-day-header/week-day-header.js";
import { WeekGridCell } from "../week-grid-cell/week-grid-cell.js";
import {
  rowHeaderStyle,
  rowLabelStyle,
  rowStyle,
  rowTimeStyle,
  weekGridStyle,
  weekScrollStyle,
} from "./styles.js";

export const WeekGrid = ({ days, today, itemsOn, myItemsOn, ...cellProps }: PlannerViewProps) => (
  <div style={weekScrollStyle}>
    <div style={weekGridStyle} data-testid="meal-planner-week">
      <div />
      {days.map((date) => (
        <WeekDayHeader
          key={date}
          date={date}
          isToday={date === today}
          energy={toDayEnergy(myItemsOn(date), cellProps.energyByItem)}
        />
      ))}
      {PLANNER_FOOD_TYPES.map((foodType) => (
        <div key={foodType} style={rowStyle}>
          <div style={rowHeaderStyle}>
            <Text
              variant="body"
              element="span"
              style={rowLabelStyle}
              textId={`food.planner.foodTypes.${foodType}`}
            />
            <Text
              variant="caption"
              element="span"
              style={rowTimeStyle}
              value={FOOD_PLAN_DEFAULT_START_TIMES[foodType]}
            />
          </div>
          {days.map((date) => (
            <WeekGridCell
              key={date}
              date={date}
              foodType={foodType}
              isToday={date === today}
              items={itemsOn(date).filter((item) => item.foodType === foodType)}
              {...cellProps}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);
