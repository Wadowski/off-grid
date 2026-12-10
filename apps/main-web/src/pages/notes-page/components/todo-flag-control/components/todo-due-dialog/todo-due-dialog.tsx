// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Text, TextField } from "@offgrid/ui";
import { useRef, useState, type FormEvent } from "react";
import { todoDueDialogFooterStyle, todoDueDialogFormStyle } from "./styles.js";
import type { TodoDueDialogProps } from "./types.js";

// Asks for the optional end date of a to-do. The parent mounts it when the person asks to mark a
// note or to change its date, and unmounts it when the dialog closes. An empty date means no end
// date. The form lets Enter confirm, and Escape or Cancel close without a call.
export const TodoDueDialog = ({
  mode,
  initialDueOn,
  placement,
  saving,
  failed,
  onConfirm,
  onCancel,
}: TodoDueDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(initialDueOn ?? "");
  const isEdit = mode === "edit";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!saving) {
      onConfirm(value === "" ? null : value);
    }
  };

  return (
    <Dialog
      dialogRef={dialogRef}
      placement={placement}
      labelledBy="todo-due-heading"
      onClose={onCancel}
      testId="todo-due-dialog"
    >
      <form style={todoDueDialogFormStyle} onSubmit={submit} aria-busy={saving}>
        <div id="todo-due-heading">
          <Text
            variant="subheading"
            textId={isEdit ? "notes.todo.dialog.titleEdit" : "notes.todo.dialog.titleMark"}
          />
        </div>
        <TextField
          type="date"
          label={<Text variant="caption" textId="notes.todo.dialog.dateLabel" />}
          footer={<Text variant="caption" textId="notes.todo.dialog.dateHint" />}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoFocus
          data-testid="todo-due-input"
        />
        {failed ? (
          <div role="alert">
            <Text variant="error" textId="notes.todo.saveFailed" />
          </div>
        ) : null}
        <div style={todoDueDialogFooterStyle}>
          <Button
            type="button"
            variant="ghost"
            onClick={() => dialogRef.current?.close()}
            data-testid="todo-due-cancel"
          >
            <Text variant="action" textId="notes.todo.dialog.cancel" />
          </Button>
          <Button type="submit" variant="primary" disabled={saving} data-testid="todo-due-confirm">
            <Text
              variant="action"
              textId={isEdit ? "notes.todo.dialog.confirmSave" : "notes.todo.dialog.confirmMark"}
            />
          </Button>
        </div>
      </form>
    </Dialog>
  );
};
