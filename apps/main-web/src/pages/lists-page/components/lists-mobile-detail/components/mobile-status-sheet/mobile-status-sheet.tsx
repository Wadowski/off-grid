// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ActionSheet } from "@offgrid/ui";
import { toStatusSheetActions } from "./to-status-sheet-actions.js";
import type { MobileStatusSheetProps } from "./types.js";

export const MobileStatusSheet = ({ item, onSelect, onClose }: MobileStatusSheetProps) => (
  <ActionSheet
    title="lists.mobile.statusSheetTitle"
    titleValues={{ text: item.text }}
    items={toStatusSheetActions(item.listType, item.status, onSelect)}
    onClose={onClose}
    testId="mobile-status-sheet"
    itemTestId={(action) => action.testId}
  />
);
