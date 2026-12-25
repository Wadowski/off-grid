// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, IconTile, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { AssigneeAvatars } from "../assignee-avatars/assignee-avatars.js";
import { EnergyText } from "../energy-text/energy-text.js";
import { MealFlags } from "../meal-flags/meal-flags.js";
import { rowBodyStyle, rowMetaStyle, rowStyle, rowTitleStyle } from "./styles.js";
import type { DayMealRowProps } from "./types.js";

export const DayMealRow = ({
  item,
  energy,
  overdue,
  showAssignees,
  onOpenActions,
}: DayMealRowProps) => {
  const { t } = useTranslation();

  return (
    <li style={rowStyle} data-testid={`planner-item-${item.id}`}>
      <IconTile
        size="2.5rem"
        background={cssVar("color-accent-soft")}
        color={cssVar("color-primary")}
      >
        <MaterialIcon name="restaurant" size="1.25rem" color="currentColor" />
      </IconTile>
      <span style={rowBodyStyle}>
        <Text variant="body" element="span" style={rowTitleStyle} value={item.title} />
        <span style={rowMetaStyle}>
          <Text
            variant="status"
            element="span"
            textId="food.planner.servingCount"
            values={{ count: item.servings }}
          />
          <span aria-hidden="true">·</span>
          <Text
            variant="status"
            element="span"
            textId="food.planner.minutes"
            values={{ count: item.durationMinutes }}
          />
          {energy === undefined ? null : (
            <>
              <span aria-hidden="true">·</span>
              <EnergyText amount={energy.amountPerServing} partial={energy.partial} />
            </>
          )}
        </span>
        <MealFlags item={item} overdue={overdue} detailed />
      </span>
      {showAssignees ? <AssigneeAvatars item={item} /> : null}
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("food.planner.actionsFor", { meal: item.title })}
        aria-haspopup="dialog"
        data-testid={`planner-menu-${item.id}`}
        onClick={() => onOpenActions(item)}
      >
        <MaterialIcon name="more_vert" size="1.25rem" color={cssVar("color-muted")} />
      </Button>
    </li>
  );
};
