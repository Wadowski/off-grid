// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MenuAction } from "@offgrid/ui";
import type { PlannerItem } from "../../food/types.js";
import type { PlannedMealHandlers } from "./types.js";

export const toPlannedMealActions = (
  item: PlannerItem,
  { onView, onMove, onRemove }: PlannedMealHandlers,
): readonly MenuAction[] => {
  const view: MenuAction = {
    id: "view",
    textId: "food.planner.viewMeal",
    icon: "menu_book",
    tone: "default",
    testId: `planner-view-${item.id}`,
    onSelect: () => onView(item),
  };
  if (!item.canEdit) {
    return [view];
  }
  return [
    view,
    {
      id: "move",
      textId: "food.planner.actions.move",
      icon: "event_repeat",
      tone: "default",
      testId: `planner-move-${item.id}`,
      onSelect: () => onMove(item),
    },
    {
      id: "remove",
      textId: "food.planner.actions.remove",
      icon: "delete",
      tone: "danger",
      testId: `planner-remove-${item.id}`,
      onSelect: () => onRemove(item),
    },
  ];
};
