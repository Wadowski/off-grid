// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MenuAction } from "@offgrid/ui";
import type { ListItemAssigneeOption } from "./types.js";

export const toAssigneeActions = (
  assignees: readonly ListItemAssigneeOption[],
  currentAssigneeUserId: string | null,
  onSelect: (assigneeUserId: string | null) => void,
  testIdPrefix: string,
): MenuAction[] => [
  {
    id: "unassigned",
    textId: "lists.items.assignee.none",
    icon: currentAssigneeUserId === null ? "check" : "person_off",
    tone: "default",
    testId: `${testIdPrefix}-unassigned`,
    onSelect: () => onSelect(null),
  },
  ...assignees.map((assignee) => ({
    id: assignee.value,
    label: assignee.label,
    icon: assignee.value === currentAssigneeUserId ? "check" : "person",
    tone: "default" as const,
    testId: `${testIdPrefix}-${assignee.value}`,
    onSelect: () => onSelect(assignee.value),
  })),
];
