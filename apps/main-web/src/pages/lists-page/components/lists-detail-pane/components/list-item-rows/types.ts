// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { ListItem, ListItemAssigneeOption } from "../../../../../../lists/items/types.js";
import type { ListItemGroups } from "../../../../../../lists/items/types.js";

export type ListItemHandlers = {
  readonly onToggle: (item: ListItem, checked: boolean) => void;
  readonly onStatus: (item: ListItem, status: string) => void;
  readonly onAssignee: (item: ListItem, assigneeUserId: string | null) => void;
  readonly onEditText: (item: ListItem, text: string) => void;
  readonly onTrash: (item: ListItem) => void;
};

export type ListItemRowsProps = {
  readonly listType: ListType;
  readonly groups: ListItemGroups;
  readonly readOnly: boolean;
  readonly assignees: readonly ListItemAssigneeOption[];
  readonly handlers: ListItemHandlers;
};
