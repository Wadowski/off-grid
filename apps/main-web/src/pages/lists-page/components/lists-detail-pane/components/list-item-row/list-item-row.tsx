// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox, Text } from "@offgrid/ui";
import { useState } from "react";
import { toStatusTextId } from "../../../../../../lists/items/to-status-text-id.js";
import { ListItemActionsMenu } from "../list-item-actions-menu/list-item-actions-menu.js";
import { ListItemAssigneeSelect } from "../list-item-assignee-select/list-item-assignee-select.js";
import { ListItemStatusMenu } from "../list-item-status-menu/list-item-status-menu.js";
import { ListItemTextEditor } from "../list-item-text-editor/list-item-text-editor.js";
import { listItemDoneTextStyle, listItemRowStyle } from "./styles.js";
import type { ListItemRowProps } from "./types.js";

export const ListItemRow = ({ item, readOnly, assignees, handlers }: ListItemRowProps) => {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <li data-testid="list-item-row" data-item-id={item.id} style={listItemRowStyle}>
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
    <li data-testid="list-item-row" data-item-id={item.id} style={listItemRowStyle}>
      <Checkbox
        data-testid="list-item-checkbox"
        checked={item.checked}
        disabled={readOnly}
        onChange={(event) => handlers.onToggle(item, event.target.checked)}
        label={
          <span style={item.checked ? listItemDoneTextStyle : undefined}>
            <Text variant="body" value={item.text} />
          </span>
        }
      />
      {readOnly ? (
        <Text variant="caption" textId={toStatusTextId(item.status)} />
      ) : (
        <ListItemStatusMenu item={item} onSelect={(status) => handlers.onStatus(item, status)} />
      )}
      {readOnly ? null : (
        <ListItemAssigneeSelect
          item={item}
          assignees={assignees}
          onSelect={(assigneeUserId) => handlers.onAssignee(item, assigneeUserId)}
        />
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
