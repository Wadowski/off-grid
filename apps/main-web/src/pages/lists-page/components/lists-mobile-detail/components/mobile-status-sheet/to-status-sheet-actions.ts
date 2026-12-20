// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemStatusOptionsByType, type ListType } from "@offgrid/contracts";
import type { MenuAction } from "@offgrid/ui";
import { toStatusTextId } from "../../../../../../lists/items/to-status-text-id.js";

export const toStatusSheetActions = (
  listType: ListType,
  currentStatus: string,
  onSelect: (status: string) => void,
): MenuAction[] =>
  listItemStatusOptionsByType[listType].map((option) => ({
    id: option.status,
    textId: toStatusTextId(option.status),
    icon:
      option.status === currentStatus
        ? "check"
        : option.isDone
          ? "check_circle"
          : "radio_button_unchecked",
    tone: "default",
    testId: `mobile-status-option-${option.status}`,
    onSelect: () => onSelect(option.status),
  }));
