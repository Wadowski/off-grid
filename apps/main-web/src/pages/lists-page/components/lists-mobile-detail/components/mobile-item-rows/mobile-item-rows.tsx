// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileItemRow } from "../mobile-item-row/mobile-item-row.js";
import { mobileItemRowsStyle } from "./styles.js";
import type { MobileItemRowsProps } from "./types.js";

export const MobileItemRows = ({
  items,
  readOnly,
  assignees,
  handlers,
  editingItemId,
  onStopEditing,
  onOpenActions,
  onOpenAssignee,
}: MobileItemRowsProps) => (
  <ul role="list" data-testid="mobile-item-rows" style={mobileItemRowsStyle}>
    {items.map((item) => (
      <MobileItemRow
        key={item.id}
        item={item}
        readOnly={readOnly}
        assignees={assignees}
        handlers={handlers}
        isEditing={item.id === editingItemId}
        onStopEditing={onStopEditing}
        onOpenActions={onOpenActions}
        onOpenAssignee={onOpenAssignee}
      />
    ))}
  </ul>
);
