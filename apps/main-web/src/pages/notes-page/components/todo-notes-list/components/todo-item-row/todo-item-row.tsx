// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Checkbox, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { todoItemRowStyle, todoItemRowTextStyle } from "./styles.js";
import type { TodoItemRowProps } from "./types.js";

export const TodoItemRow = ({ text, index, pending, onTick }: TodoItemRowProps) => {
  const { t } = useTranslation();
  return (
    <li style={todoItemRowStyle}>
      <Checkbox
        label={<Text variant="body" value={text} style={todoItemRowTextStyle} />}
        checked={pending}
        disabled={pending}
        aria-label={t("notes.todo.itemLabel", { item: text })}
        data-testid="todo-item"
        onChange={() => onTick(index)}
      />
    </li>
  );
};
