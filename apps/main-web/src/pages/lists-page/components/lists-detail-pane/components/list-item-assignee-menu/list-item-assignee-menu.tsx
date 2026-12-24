// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toAssigneeActions } from "../../../../../../lists/items/to-assignee-actions.js";
import { ListItemAssigneeBadge } from "../list-item-assignee-badge/list-item-assignee-badge.js";
import type { ListItemAssigneeMenuProps } from "./types.js";

export const ListItemAssigneeMenu = ({ item, assignees, onSelect }: ListItemAssigneeMenuProps) => {
  const { t } = useTranslation();
  const assignee = assignees.find((candidate) => candidate.value === item.assigneeUserId);
  return (
    <Menu
      label={
        assignee === undefined
          ? t("lists.items.assignee.assign", { text: item.text })
          : t("lists.items.assignee.change", { name: assignee.label, text: item.text })
      }
      items={toAssigneeActions(
        assignees,
        item.assigneeUserId ?? null,
        onSelect,
        "list-item-assignee-option",
      )}
      triggerTestId="list-item-assignee"
      menuTestId="list-item-assignee-menu"
      triggerContent={<ListItemAssigneeBadge name={assignee?.label} />}
      triggerIconOnly
    />
  );
};
