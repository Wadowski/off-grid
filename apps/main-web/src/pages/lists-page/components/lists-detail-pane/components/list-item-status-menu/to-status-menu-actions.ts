// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemStatusOptionsByType, type ListType } from "@offgrid/contracts";
import type { MenuAction } from "@offgrid/ui";
import { toStatusTextId } from "../../../../../../lists/items/to-status-text-id.js";

export const toStatusMenuActions = (
  listType: ListType,
  onSelect: (status: string) => void,
): MenuAction[] =>
  listItemStatusOptionsByType[listType].map((option) => ({
    id: option.status,
    textId: toStatusTextId(option.status),
    icon: option.isDone ? "check_circle" : "radio_button_unchecked",
    tone: "default",
    testId: `list-item-status-option-${option.status}`,
    onSelect: () => onSelect(option.status),
  }));
