// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toPlannedMealActions } from "../../to-planned-meal-actions.js";
import { AssigneeAvatars } from "../assignee-avatars/assignee-avatars.js";
import { EnergyText } from "../energy-text/energy-text.js";
import { MealFlags } from "../meal-flags/meal-flags.js";
import { cardMenuStyle, cardMetaStyle, cardStyle, cardTitleStyle } from "./styles.js";
import type { PlannedMealCardProps } from "./types.js";

export const PlannedMealCard = ({
  item,
  energy,
  overdue,
  showAssignees,
  ...handlers
}: PlannedMealCardProps) => {
  const { t } = useTranslation();

  return (
    <li style={cardStyle} data-testid={`planner-item-${item.id}`}>
      <Text variant="body" element="span" style={cardTitleStyle} value={item.title} />
      <span style={cardMenuStyle}>
        <Menu
          label={t("food.planner.actionsFor", { meal: item.title })}
          items={toPlannedMealActions(item, handlers)}
          triggerSize="icon-small"
          triggerTestId={`planner-menu-${item.id}`}
          menuTestId={`planner-menu-panel-${item.id}`}
        />
      </span>
      {energy === undefined ? null : (
        <EnergyText
          amount={energy.amountPerServing}
          partial={energy.partial}
          style={cardMetaStyle}
        />
      )}
      {showAssignees ? <AssigneeAvatars item={item} /> : null}
      <MealFlags item={item} overdue={overdue} detailed={false} />
    </li>
  );
};
