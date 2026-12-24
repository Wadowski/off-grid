// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toMarkAsActions } from "../../../../../../lists/items/to-mark-as-actions.js";
import type { ListItemActionsMenuProps } from "./types.js";

export const ListItemActionsMenu = ({
  item,
  onStatus,
  onEditText,
  onTrash,
}: ListItemActionsMenuProps) => {
  const { t } = useTranslation();
  return (
    <Menu
      label={t("lists.items.actions.label", { text: item.text })}
      items={[
        ...toMarkAsActions(item, onStatus, "list-item-status-option"),
        {
          id: "edit-text",
          textId: "lists.items.actions.editText",
          icon: "edit",
          tone: "default",
          testId: "list-item-action-edit",
          onSelect: onEditText,
        },
        {
          id: "trash",
          textId: "lists.items.actions.trash",
          icon: "delete",
          tone: "danger",
          testId: "list-item-action-trash",
          onSelect: onTrash,
        },
      ]}
      triggerTestId="list-item-actions"
      menuTestId="list-item-actions-menu"
    />
  );
};
