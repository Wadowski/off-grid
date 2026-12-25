// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_PLAN_DEFAULT_START_TIMES } from "@offgrid/contracts";
import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { DayMealRow } from "../day-meal-row/day-meal-row.js";
import {
  nothingPlannedStyle,
  sectionAddLabelStyle,
  sectionAddStyle,
  sectionHeadingRowStyle,
  sectionHeadingStyle,
  sectionListStyle,
  sectionStyle,
  sectionTimeStyle,
  sectionTitleStyle,
} from "./styles.js";
import type { DaySectionProps } from "./types.js";

export const DaySection = ({
  date,
  foodType,
  items,
  energyByItem,
  overdueByItem,
  showAssignees,
  addAllowed,
  onAdd,
  onOpenActions,
}: DaySectionProps) => {
  const addTextId = `food.planner.addType.${foodType}` as const;
  const testId = `planner-add-${foodType}-${date}`;

  return (
    <section style={sectionStyle} data-testid="meal-planner-day-column" data-date={date}>
      <div style={sectionHeadingRowStyle}>
        <div style={sectionHeadingStyle}>
          <h2 style={sectionHeadingStyle}>
            <Text
              variant="body"
              element="span"
              style={sectionTitleStyle}
              textId={`food.planner.foodTypes.${foodType}`}
            />
          </h2>
          {items.length === 0 || !addAllowed ? null : (
            <Button
              variant="ghost"
              size="icon-small"
              ariaLabelTextId={addTextId}
              data-testid={testId}
              onClick={() => onAdd(date, foodType)}
            >
              <MaterialIcon name="add" size="1.125rem" color="currentColor" />
            </Button>
          )}
        </div>
        <Text
          variant="caption"
          element="span"
          style={sectionTimeStyle}
          value={FOOD_PLAN_DEFAULT_START_TIMES[foodType]}
        />
      </div>
      <div style={sectionStyle} data-testid={`meal-planner-${foodType}-${date}`}>
        {items.length === 0 && !addAllowed ? (
          <Text
            variant="status"
            element="span"
            style={nothingPlannedStyle}
            textId="food.planner.nothingPlanned"
          />
        ) : null}
        {items.length === 0 && addAllowed ? (
          <div style={sectionAddStyle}>
            <Button
              variant="dashed"
              size="small"
              data-testid={testId}
              onClick={() => onAdd(date, foodType)}
            >
              <span style={sectionAddLabelStyle}>
                <MaterialIcon name="add" size="1.125rem" color="currentColor" />
                <Text variant="label" element="span" textId={addTextId} />
              </span>
            </Button>
          </div>
        ) : null}
        {items.length === 0 ? null : (
          <ul style={sectionListStyle}>
            {items.map((item) => (
              <DayMealRow
                key={item.id}
                item={item}
                energy={energyByItem[item.id]}
                overdue={overdueByItem[item.id] ?? []}
                showAssignees={showAssignees}
                onOpenActions={onOpenActions}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
