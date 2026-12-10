// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Children, useContext } from "react";
import { toTodoIndex } from "../../../../../../../../notes/editor/to-todo-index.js";
import { MarkdownTodoContext } from "../../todo-context.js";
import { MentionText } from "../mention-text/mention-text.js";
import { isTaskInput } from "./is-task-input.js";
import { TaskListItem } from "../task-list-item/task-list-item.js";
import { markdownTaskListStyle } from "./styles.js";
import type { MarkdownListItemProps } from "./types.js";

export const MarkdownListItem = ({ children, sourceLine }: MarkdownListItemProps) => {
  const todo = useContext(MarkdownTodoContext);
  const [first, ...rest] = Children.toArray(children);
  if (isTaskInput(first)) {
    const todoIndex =
      todo === null || sourceLine === undefined ? null : toTodoIndex(todo.content, sourceLine);
    const toggleTask = (checked: boolean): void => {
      if (todo !== null && todo.enabled && todoIndex !== null) {
        todo.onToggle(todoIndex, checked);
      }
    };
    return (
      <li style={markdownTaskListStyle}>
        <TaskListItem
          checked={first.props.checked === true}
          enabled={todo?.enabled === true && todoIndex !== null}
          onToggle={toggleTask}
        >
          <MentionText>{rest}</MentionText>
        </TaskListItem>
      </li>
    );
  }
  return (
    <li>
      <MentionText>{children}</MentionText>
    </li>
  );
};
