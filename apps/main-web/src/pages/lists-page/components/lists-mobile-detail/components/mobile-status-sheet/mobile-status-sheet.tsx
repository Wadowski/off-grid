// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileActionSheet } from "../mobile-action-sheet/mobile-action-sheet.js";
import { toStatusSheetActions } from "./to-status-sheet-actions.js";
import type { MobileStatusSheetProps } from "./types.js";

export const MobileStatusSheet = ({ item, onSelect, onClose }: MobileStatusSheetProps) => (
  <MobileActionSheet
    title="lists.mobile.statusSheetTitle"
    titleValues={{ text: item.text }}
    items={toStatusSheetActions(item.listType, item.status, onSelect)}
    onClose={onClose}
    testId="mobile-status-sheet"
    itemTestId={(action) => action.testId}
  />
);
