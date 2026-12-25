// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatWeekdayDay } from "../../../../food/format-weekday-day.js";
import { PlannedMealCard } from "../planned-meal-card/planned-meal-card.js";
import {
  cellAddStyle,
  cellContentStyle,
  cellListStyle,
  cellStyle,
  todayCellStyle,
} from "./styles.js";
import type { WeekGridCellProps } from "./types.js";

export const WeekGridCell = ({
  date,
  foodType,
  isToday,
  items,
  energyByItem,
  overdueByItem,
  showAssignees,
  addAllowed,
  onAdd,
  ...handlers
}: WeekGridCellProps) => {
  const { t } = useTranslation();
  const values = {
    foodType: t(`food.planner.foodTypes.${foodType}`).toLocaleLowerCase(),
    day: formatWeekdayDay(date, "short"),
  };

  return (
    <section
      className="og-reveal-host"
      style={isToday ? todayCellStyle : cellStyle}
      aria-label={t("food.planner.slot", values)}
      data-testid="meal-planner-day-column"
      data-date={date}
    >
      <div style={cellContentStyle} data-testid={`meal-planner-${foodType}-${date}`}>
        <ul style={cellListStyle}>
          {items.map((item) => (
            <PlannedMealCard
              key={item.id}
              item={item}
              energy={energyByItem[item.id]}
              overdue={overdueByItem[item.id] ?? []}
              showAssignees={showAssignees}
              {...handlers}
            />
          ))}
        </ul>
        {addAllowed ? (
          <div className={items.length === 0 ? undefined : "og-reveal-add"} style={cellAddStyle}>
            <Button
              variant="dashed"
              size="small"
              aria-label={t("food.planner.addOn", values)}
              data-testid={`planner-add-${foodType}-${date}`}
              onClick={() => onAdd(date, foodType)}
            >
              <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
};
