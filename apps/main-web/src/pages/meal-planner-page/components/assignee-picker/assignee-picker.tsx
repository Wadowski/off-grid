// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { AssigneeRow } from "./components/assignee-row/assignee-row.js";
import { sortPickerMembers } from "./sort-picker-members.js";
import { fieldsetStyle, hintStyle, legendStyle } from "./styles.js";
import type { AssigneePickerProps } from "./types.js";

export const AssigneePicker = ({
  members,
  status,
  userId,
  selection,
  onChange,
  onRetry,
}: AssigneePickerProps) => (
  <fieldset style={fieldsetStyle}>
    <legend style={legendStyle}>
      <Text variant="label" element="span" textId="food.planner.whoIsEating" />
    </legend>
    {status === "failed" ? (
      <>
        <Text variant="error" role="alert" textId="food.planner.membersFailed" />
        <Button
          variant="secondary"
          size="small"
          onClick={onRetry}
          data-testid="planner-members-retry"
        >
          <Text variant="action" element="span" textId="food.planner.retry" />
        </Button>
      </>
    ) : null}
    {status === "ready"
      ? sortPickerMembers(members, userId).map((member) => (
          <AssigneeRow
            key={member.userId}
            member={member}
            isSelf={member.userId === userId}
            servings={selection[member.userId]}
            onChange={(servings) => onChange(member.userId, servings)}
          />
        ))
      : null}
    <Text variant="status" element="span" style={hintStyle} textId="food.planner.everyoneHint" />
  </fieldset>
);
