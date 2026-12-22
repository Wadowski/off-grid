// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { listItemNoticeStyle } from "./styles.js";
import type { ListItemNoticeProps } from "./types.js";

export const ListItemNotice = ({ notice, onDismiss }: ListItemNoticeProps) => (
  <div
    role="status"
    data-testid={notice === "conflict" ? "list-item-conflict-notice" : "list-item-changed-notice"}
    style={listItemNoticeStyle}
  >
    <Text
      variant="body"
      textId={notice === "conflict" ? "lists.items.conflict" : "lists.items.changedByOthers"}
    />
    <Button variant="ghost" size="small" onClick={onDismiss}>
      <Text variant="action" textId="lists.items.dismiss" />
    </Button>
  </div>
);
