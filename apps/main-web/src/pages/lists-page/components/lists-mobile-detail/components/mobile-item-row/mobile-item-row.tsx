// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, Button, Checkbox, Text, initialsOf } from "@offgrid/ui";
import { useState } from "react";
import { toStatusTextId } from "../../../../../../lists/items/to-status-text-id.js";
import { ListItemActionsMenu } from "../../../lists-detail-pane/components/list-item-actions-menu/list-item-actions-menu.js";
import { ListItemTextEditor } from "../../../lists-detail-pane/components/list-item-text-editor/list-item-text-editor.js";
import {
  mobileItemDoneTextStyle,
  mobileItemEditingRowStyle,
  mobileItemRowStyle,
  mobileItemTextStyle,
  mobileUnassignedAvatarStyle,
} from "./styles.js";
import type { MobileItemRowProps } from "./types.js";

export const MobileItemRow = ({
  item,
  readOnly,
  assignees,
  handlers,
  onOpenStatus,
  onOpenAssignee,
}: MobileItemRowProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const assignee = assignees.find((candidate) => candidate.value === item.assigneeUserId);
  const statusTextId = toStatusTextId(item.status);

  if (isEditing) {
    return (
      <li data-testid="mobile-item-row" data-item-id={item.id} style={mobileItemEditingRowStyle}>
        <ListItemTextEditor
          initialText={item.text}
          onCancel={() => setIsEditing(false)}
          onSave={(text) => {
            setIsEditing(false);
            handlers.onEditText(item, text);
          }}
        />
      </li>
    );
  }

  return (
    <li data-testid="mobile-item-row" data-item-id={item.id} style={mobileItemRowStyle}>
      <span style={mobileItemTextStyle}>
        <Checkbox
          data-testid="list-item-checkbox"
          checked={item.checked}
          disabled={readOnly}
          onChange={(event) => handlers.onToggle(item, event.target.checked)}
          label={
            <span style={item.checked ? mobileItemDoneTextStyle : undefined}>
              <Text variant="body" value={item.text} />
            </span>
          }
        />
      </span>
      {readOnly ? (
        <Text variant="caption" textId={statusTextId} />
      ) : (
        <Button
          variant="ghost"
          size="medium"
          data-testid="list-item-status"
          onClick={() => onOpenStatus(item)}
        >
          <Text variant="caption" textId={statusTextId} />
        </Button>
      )}
      {readOnly ? null : (
        <Button
          variant="ghost"
          size="icon"
          data-testid="list-item-assignee"
          ariaLabelTextId="lists.items.assignee.label"
          onClick={() => onOpenAssignee(item)}
        >
          {assignee === undefined ? (
            <span aria-hidden="true" style={mobileUnassignedAvatarStyle}>
              +
            </span>
          ) : (
            <Avatar initials={initialsOf(assignee.label)} size="1.5rem" />
          )}
        </Button>
      )}
      {readOnly ? null : (
        <ListItemActionsMenu
          item={item}
          onEditText={() => setIsEditing(true)}
          onTrash={() => handlers.onTrash(item)}
        />
      )}
    </li>
  );
};
