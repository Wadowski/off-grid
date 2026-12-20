// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ActionSheet } from "@offgrid/ui";
import { toAssigneeSheetActions } from "./to-assignee-sheet-actions.js";
import type { MobileAssigneeSheetProps } from "./types.js";

export const MobileAssigneeSheet = ({
  item,
  assignees,
  onSelect,
  onClose,
}: MobileAssigneeSheetProps) => (
  <ActionSheet
    title="lists.mobile.assigneeSheetTitle"
    titleValues={{ text: item.text }}
    items={toAssigneeSheetActions(assignees, item.assigneeUserId ?? null, onSelect)}
    onClose={onClose}
    testId="mobile-assignee-sheet"
    itemTestId={(action) => action.testId}
  />
);
