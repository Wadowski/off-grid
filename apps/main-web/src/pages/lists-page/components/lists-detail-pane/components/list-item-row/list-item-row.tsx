// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox, Text } from "@offgrid/ui";
import { useState } from "react";
import { ListItemActionsMenu } from "../list-item-actions-menu/list-item-actions-menu.js";
import { ListItemAssigneeMenu } from "../list-item-assignee-menu/list-item-assignee-menu.js";
import { ListItemTextEditor } from "../list-item-text-editor/list-item-text-editor.js";
import { listItemDoneTextStyle, listItemRowStyle } from "./styles.js";
import type { ListItemRowProps } from "./types.js";
import { MentionedText } from "../../../../../../mentions/components/mentioned-text/mentioned-text.js";

export const ListItemRow = ({ item, readOnly, assignees, handlers }: ListItemRowProps) => {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <li data-testid="list-item-row" data-item-id={item.id} style={listItemRowStyle}>
        <ListItemTextEditor
          listId={item.listId}
          placement="desktop"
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
    <li
      data-testid="list-item-row"
      data-item-id={item.id}
      data-status={item.status}
      style={listItemRowStyle}
    >
      <Checkbox
        data-testid="list-item-checkbox"
        appearance="plain"
        checked={item.checked}
        disabled={readOnly}
        onChange={(event) => handlers.onToggle(item, event.target.checked)}
        label={
          <span style={item.checked ? listItemDoneTextStyle : undefined}>
            <Text variant="body">
              <MentionedText text={item.text} mentions={item.mentions} />
            </Text>
          </span>
        }
      />
      {readOnly ? null : (
        <ListItemAssigneeMenu
          item={item}
          assignees={assignees}
          onSelect={(assigneeUserId) => handlers.onAssignee(item, assigneeUserId)}
        />
      )}
      {readOnly ? null : (
        <ListItemActionsMenu
          item={item}
          onStatus={(status) => handlers.onStatus(item, status)}
          onEditText={() => setIsEditing(true)}
          onTrash={() => handlers.onTrash(item)}
        />
      )}
    </li>
  );
};
