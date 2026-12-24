// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MenuAction } from "@offgrid/ui";
import { toMarkAsActions } from "../../../../../../lists/items/to-mark-as-actions.js";
import type { ListItem } from "../../../../../../lists/items/types.js";
import type { ListItemHandlers } from "../../../lists-detail-pane/components/list-item-rows/types.js";

export const toItemSheetActions = (
  item: ListItem,
  assignLabel: string,
  handlers: ListItemHandlers,
  onAssign: () => void,
  onEdit: () => void,
): MenuAction[] => [
  ...toMarkAsActions(item, (status) => handlers.onStatus(item, status), "mobile-status-option"),
  {
    id: "assign",
    label: assignLabel,
    icon: "person",
    tone: "default",
    testId: "mobile-item-action-assign",
    onSelect: onAssign,
  },
  {
    id: "edit-text",
    textId: "lists.items.actions.editText",
    icon: "edit",
    tone: "default",
    testId: "list-item-action-edit",
    onSelect: onEdit,
  },
  {
    id: "trash",
    textId: "lists.items.actions.trash",
    icon: "delete",
    tone: "danger",
    testId: "list-item-action-trash",
    onSelect: () => handlers.onTrash(item),
  },
];
