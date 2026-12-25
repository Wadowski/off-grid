// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Checkbox, MaterialIcon, Text, VisuallyHidden, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { ListItemAssigneeBadge } from "../../../lists-detail-pane/components/list-item-assignee-badge/list-item-assignee-badge.js";
import { ListItemTextEditor } from "../../../lists-detail-pane/components/list-item-text-editor/list-item-text-editor.js";
import {
  mobileItemDoneTextStyle,
  mobileItemEditingRowStyle,
  mobileItemRowStyle,
  mobileItemTextStyle,
} from "./styles.js";
import type { MobileItemRowProps } from "./types.js";
import { MentionedText } from "../../../../../../mentions/components/mentioned-text/mentioned-text.js";

export const MobileItemRow = ({
  item,
  readOnly,
  assignees,
  handlers,
  isEditing,
  onStopEditing,
  onOpenActions,
  onOpenAssignee,
}: MobileItemRowProps) => {
  const { t } = useTranslation();
  const assignee = assignees.find((candidate) => candidate.value === item.assigneeUserId);

  if (isEditing) {
    return (
      <li data-testid="mobile-item-row" data-item-id={item.id} style={mobileItemEditingRowStyle}>
        <ListItemTextEditor
          listId={item.listId}
          placement="phone"
          initialText={item.text}
          onCancel={onStopEditing}
          onSave={(text) => {
            onStopEditing();
            handlers.onEditText(item, text);
          }}
        />
      </li>
    );
  }

  return (
    <li
      data-testid="mobile-item-row"
      data-item-id={item.id}
      data-status={item.status}
      style={mobileItemRowStyle}
    >
      <span style={mobileItemTextStyle}>
        <Checkbox
          data-testid="list-item-checkbox"
          appearance="plain"
          checked={item.checked}
          disabled={readOnly}
          onChange={(event) => handlers.onToggle(item, event.target.checked)}
          label={
            <span style={item.checked ? mobileItemDoneTextStyle : undefined}>
              <Text variant="body">
                <MentionedText text={item.text} mentions={item.mentions} />
              </Text>
            </span>
          }
        />
      </span>
      {readOnly ? null : (
        <Button
          variant="ghost"
          size="icon"
          data-testid="list-item-assignee"
          aria-label={
            assignee === undefined
              ? t("lists.items.assignee.assign", { text: item.text })
              : t("lists.items.assignee.change", { name: assignee.label, text: item.text })
          }
          onClick={() => onOpenAssignee(item)}
        >
          <ListItemAssigneeBadge name={assignee?.label} />
        </Button>
      )}
      {readOnly ? null : (
        <Button
          variant="ghost"
          size="icon"
          data-testid="list-item-actions"
          onClick={() => onOpenActions(item)}
        >
          <VisuallyHidden>
            <Text variant="body" textId="lists.items.actions.label" values={{ text: item.text }} />
          </VisuallyHidden>
          <MaterialIcon name="more_vert" size="1.5rem" color={cssVar("color-muted")} />
        </Button>
      )}
    </li>
  );
};
