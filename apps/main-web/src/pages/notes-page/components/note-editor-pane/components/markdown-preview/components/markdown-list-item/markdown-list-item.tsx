// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Children } from "react";
import { isTaskInput } from "./is-task-input.js";
import { TaskListItem } from "../task-list-item/task-list-item.js";
import { markdownTaskListStyle } from "./styles.js";
import type { MarkdownListItemProps } from "./types.js";

export const MarkdownListItem = ({ children }: MarkdownListItemProps) => {
  const [first, ...rest] = Children.toArray(children);
  if (isTaskInput(first)) {
    return (
      <li style={markdownTaskListStyle}>
        <TaskListItem checked={first.props.checked === true}>{rest}</TaskListItem>
      </li>
    );
  }
  return <li>{children}</li>;
};
