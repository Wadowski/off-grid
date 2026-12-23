// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listItemStatusOptionsByType } from "@offgrid/contracts";
import type { MenuAction } from "@offgrid/ui";
import { toMarkAsTextId } from "./to-mark-as-text-id.js";
import type { ListItem } from "./types.js";

export const toMarkAsActions = (
  item: ListItem,
  onSelect: (status: string) => void,
  testIdPrefix: string,
): MenuAction[] =>
  listItemStatusOptionsByType[item.listType]
    .filter((option) => option.status !== item.status)
    .map((option) => ({
      id: option.status,
      textId: toMarkAsTextId(option.status),
      icon: option.isDone ? "check_circle" : "radio_button_unchecked",
      tone: "default",
      testId: `${testIdPrefix}-${option.status}`,
      onSelect: () => onSelect(option.status),
    }));
