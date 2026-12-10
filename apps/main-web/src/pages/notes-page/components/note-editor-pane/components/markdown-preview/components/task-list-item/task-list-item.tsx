// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox } from "@offgrid/ui";
import { taskLabelStyle, taskLabelCheckedStyle } from "./styles.js";
import type { TaskListItemProps } from "./types.js";

export const TaskListItem = ({ checked, enabled, onToggle, children }: TaskListItemProps) => (
  <Checkbox
    data-testid="note-todo-checkbox"
    checked={checked}
    disabled={enabled === false}
    onChange={(event) => onToggle(event.currentTarget.checked)}
    label={<span style={checked ? taskLabelCheckedStyle : taskLabelStyle}>{children}</span>}
  />
);
