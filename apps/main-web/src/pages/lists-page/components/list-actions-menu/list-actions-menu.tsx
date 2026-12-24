// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ActionSheet, Button, cssVar, MaterialIcon, Menu, type MenuAction } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ListActionsMenuProps } from "./types.js";

export const ListActionsMenu = ({ narrow, onTrash }: ListActionsMenuProps) => {
  const { t } = useTranslation();
  const [sheetOpen, setSheetOpen] = useState(false);
  const items: readonly MenuAction[] = [
    {
      id: "trash",
      textId: "lists.actions.trash",
      icon: "delete",
      tone: "danger",
      testId: "list-action-trash",
      onSelect: onTrash,
    },
  ];

  if (!narrow) {
    return (
      <Menu
        label={t("lists.actions.label")}
        items={items}
        triggerTestId="list-actions"
        menuTestId="list-actions-menu"
      />
    );
  }
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("lists.actions.label")}
        aria-haspopup="dialog"
        aria-expanded={sheetOpen}
        onClick={() => setSheetOpen(true)}
        data-testid="list-actions"
      >
        <MaterialIcon name="more_vert" size="1.5rem" color={cssVar("color-muted")} />
      </Button>
      {sheetOpen ? (
        <ActionSheet
          title="lists.actions.label"
          items={items}
          onClose={() => setSheetOpen(false)}
          testId="list-actions-sheet"
          itemTestId={(item) => item.testId}
        />
      ) : null}
    </>
  );
};
