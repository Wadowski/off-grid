// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItem, ListItemAssigneeOption } from "../../../../../../lists/items/types.js";

export type MobileAssigneeSheetProps = {
  readonly item: ListItem;
  readonly assignees: readonly ListItemAssigneeOption[];
  readonly onSelect: (assigneeUserId: string | null) => void;
  readonly onClose: () => void;
};
