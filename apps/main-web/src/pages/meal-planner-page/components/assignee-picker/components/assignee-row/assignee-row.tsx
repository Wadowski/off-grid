// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, Checkbox, initialsOf, Text, TextField } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { toAssigneeRequests } from "../../../../../../food/to-assignee-requests.js";
import {
  checkedRowStyle,
  memberStyle,
  nameStyle,
  rowStyle,
  servingsInputStyle,
  servingsStyle,
} from "./styles.js";
import type { AssigneeRowProps } from "./types.js";

export const AssigneeRow = ({ member, isSelf, servings, onChange }: AssigneeRowProps) => {
  const { t } = useTranslation();
  const errorId = useId();
  const name = member.displayName ?? t("food.planner.unnamedMember");
  const checked = servings !== undefined;
  const invalid = checked && toAssigneeRequests({ [member.userId]: servings }) === undefined;

  return (
    <>
      <div style={checked ? checkedRowStyle : rowStyle}>
        <div style={memberStyle}>
          <Checkbox
            appearance="plain"
            data-testid={`planner-assignee-${member.userId}`}
            checked={checked}
            onChange={(event) => onChange(event.target.checked ? "1" : undefined)}
            label={
              <span style={nameStyle}>
                <Avatar initials={initialsOf(name)} size="1.75rem" outlined />
                {isSelf ? (
                  <Text
                    variant="label"
                    element="span"
                    textId="food.planner.you"
                    values={{ name }}
                  />
                ) : (
                  <Text variant="label" element="span" value={name} />
                )}
              </span>
            }
          />
        </div>
        {checked ? (
          <div style={servingsStyle}>
            <Text variant="caption" element="span" textId="food.planner.servings" />
            <div style={servingsInputStyle}>
              <TextField
                type="number"
                min={0}
                max={1000}
                step="any"
                inputMode="decimal"
                hideLabel
                label={
                  <Text
                    variant="label"
                    element="span"
                    textId="food.planner.servingsFor"
                    values={{ name }}
                  />
                }
                aria-invalid={invalid}
                aria-describedby={invalid ? errorId : undefined}
                data-testid={`planner-assignee-servings-${member.userId}`}
                value={servings}
                onChange={(event) => onChange(event.target.value)}
              />
            </div>
          </div>
        ) : null}
      </div>
      {invalid ? (
        <div id={errorId}>
          <Text variant="error" role="alert" textId="food.planner.servingsInvalid" />
        </div>
      ) : null}
    </>
  );
};
