// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { formatDayHeading } from "../../../../calendar-views/time-format.js";
import { GuestsSkeleton } from "../../../guests/components/guests-skeleton/guests-skeleton.js";
import { detailsCardStyle, detailsRowStyle } from "../../event-details-body/styles.js";
import { usePlannedMeal } from "../../use-planned-meal.js";
import type { PlannedMealCardProps } from "./types.js";

export const PlannedMealCard = ({ plannedMeal }: PlannedMealCardProps) => {
  const { t } = useTranslation();
  const meal = usePlannedMeal(plannedMeal);

  return (
    <div style={detailsCardStyle} data-testid="event-details-planned-meal">
      <div style={detailsRowStyle}>
        <MaterialIcon name="restaurant" size="18px" color={cssVar("color-primary")} />
        <Text variant="label" textId="calendar.eventDetails.plannedMeal.heading" />
      </div>
      {meal.status === "loading" && <GuestsSkeleton rows={1} testId="planned-meal-skeleton" />}
      {meal.status === "ready" && meal.item !== undefined && (
        <>
          <Text variant="body" value={meal.item.title} />
          <Text
            variant="caption"
            textId="calendar.eventDetails.plannedMeal.summary"
            values={{
              foodType: t(`food.planner.foodTypes.${meal.item.foodType}`),
              day: formatDayHeading(meal.item.date),
              time: meal.item.startTime,
            }}
          />
        </>
      )}
      <div style={detailsRowStyle}>
        <Button
          as={Link}
          to={`/meals/planner?date=${plannedMeal.date}`}
          variant="secondary"
          size="small"
          data-testid="event-details-open-planner"
        >
          <Text variant="action" textId="calendar.eventDetails.plannedMeal.openInPlanner" />
        </Button>
      </div>
    </div>
  );
};
