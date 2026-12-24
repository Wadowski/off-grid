// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem, ListItemAssigneeOption } from "../../../../../../lists/items/types.js";
import type { ListItemHandlers } from "../../../lists-detail-pane/components/list-item-rows/types.js";

export type MobileItemRowsProps = {
  readonly items: readonly ListItem[];
  readonly readOnly: boolean;
  readonly assignees: readonly ListItemAssigneeOption[];
  readonly handlers: ListItemHandlers;
  readonly editingItemId: string | null;
  readonly onStopEditing: () => void;
  readonly onOpenActions: (item: ListItem) => void;
  readonly onOpenAssignee: (item: ListItem) => void;
};
