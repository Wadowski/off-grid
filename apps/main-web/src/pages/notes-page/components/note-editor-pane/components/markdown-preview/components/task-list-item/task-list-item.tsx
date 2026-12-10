// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox } from "@offgrid/ui";
import { taskLabelStyle, taskLabelCheckedStyle } from "./styles.js";
import type { TaskListItemProps } from "./types.js";

export const TaskListItem = ({ checked, children }: TaskListItemProps) => (
  <Checkbox
    checked={checked}
    readOnly
    disabled
    label={<span style={checked ? taskLabelCheckedStyle : taskLabelStyle}>{children}</span>}
  />
);
