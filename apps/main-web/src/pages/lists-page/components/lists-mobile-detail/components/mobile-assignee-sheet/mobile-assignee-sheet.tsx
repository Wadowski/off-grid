// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileActionSheet } from "../mobile-action-sheet/mobile-action-sheet.js";
import { toAssigneeActions } from "../../../../../../lists/items/to-assignee-actions.js";
import type { MobileAssigneeSheetProps } from "./types.js";

export const MobileAssigneeSheet = ({
  item,
  assignees,
  onSelect,
  onClose,
}: MobileAssigneeSheetProps) => (
  <MobileActionSheet
    title="lists.mobile.assigneeSheetTitle"
    titleValues={{ text: item.text }}
    items={toAssigneeActions(
      assignees,
      item.assigneeUserId ?? null,
      onSelect,
      "mobile-assignee-option",
    )}
    onClose={onClose}
    testId="mobile-assignee-sheet"
    itemTestId={(action) => action.testId}
  />
);
