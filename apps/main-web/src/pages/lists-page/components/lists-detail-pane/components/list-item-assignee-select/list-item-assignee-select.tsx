// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select } from "@offgrid/ui";
import type { ListItemAssigneeSelectProps } from "./types.js";

export const ListItemAssigneeSelect = ({
  item,
  assignees,
  onSelect,
}: ListItemAssigneeSelectProps) => (
  <Select
    data-testid="list-item-assignee"
    labelTextId="lists.items.assignee.label"
    value={item.assigneeUserId ?? ""}
    onChange={(event) => onSelect(event.target.value === "" ? null : event.target.value)}
    options={[
      { value: "", labelTextId: "lists.items.assignee.none" },
      ...assignees.map((assignee) => ({ value: assignee.value, label: assignee.label })),
    ]}
  />
);
