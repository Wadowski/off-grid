// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ActionSheet, Button, cssVar, Menu, MaterialIcon, Text } from "@offgrid/ui";
import type { MenuAction } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { PlannedMealCardProps } from "../types.js";
import {
  plannerMealCardStyle,
  plannerMealMetaStyle,
  plannerMealTitleStyle,
  plannerStatusChipStyle,
  plannerWarningStyle,
} from "../styles.js";

export const PlannedMealCard = ({
  item,
  overdue,
  narrow,
  onMove,
  onRemove,
}: PlannedMealCardProps) => {
  const { t } = useTranslation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const actions: readonly MenuAction[] = [
    {
      id: "move",
      textId: "food.planner.actions.move",
      icon: "event_repeat",
      tone: "default",
      testId: `planner-move-${item.id}`,
      onSelect: onMove,
    },
    {
      id: "remove",
      textId: "food.planner.actions.remove",
      icon: "delete",
      tone: "danger",
      testId: `planner-remove-${item.id}`,
      onSelect: onRemove,
    },
  ];
  const triggerLabel = t("food.planner.actions.menu");

  return (
    <li style={plannerMealCardStyle} data-testid={`planner-item-${item.id}`}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <span style={plannerMealTitleStyle}>{item.title}</span>
        {narrow ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={triggerLabel}
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
            data-testid={`planner-menu-${item.id}`}
          >
            <MaterialIcon name="more_vert" size="1.5rem" color={cssVar("color-muted")} />
          </Button>
        ) : (
          <Menu
            label={triggerLabel}
            items={actions}
            triggerTestId={`planner-menu-${item.id}`}
            menuTestId={`planner-menu-panel-${item.id}`}
          />
        )}
      </div>
      <span style={plannerMealMetaStyle}>
        <MaterialIcon name="schedule" size="14px" color="currentColor" /> {item.startTime} ·{" "}
        {item.durationMinutes} min
      </span>
      <span style={plannerStatusChipStyle}>
        <Text variant="body" textId={`food.planner.status.${item.status}`} />
      </span>
      {overdue.length > 0 ? (
        <div role="status" style={plannerWarningStyle}>
          <Text variant="body" textId="food.planner.prepOverdue" />
          {overdue.join(", ")}
        </div>
      ) : null}
      {narrow && sheetOpen ? (
        <ActionSheet
          title="food.planner.actions.menu"
          items={actions}
          onClose={() => setSheetOpen(false)}
          testId={`planner-sheet-${item.id}`}
          itemTestId={(action) => action.testId}
        />
      ) : null}
    </li>
  );
};
