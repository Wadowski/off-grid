// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Text, TextField } from "@offgrid/ui";
import { useRef, useState, type FormEvent } from "react";
import { DiscardChangesDialog } from "../../../../../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../../../../../forms/discard-changes-dialog/use-discard-guard.js";
import { todoDueDialogFooterStyle, todoDueDialogFormStyle } from "./styles.js";
import type { TodoDueDialogProps } from "./types.js";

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
  const dirty = value !== (initialDueOn ?? "");
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty,
    close: () => dialogRef.current?.close(),
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!saving) {
      onConfirm(value === "" ? null : value);
    }
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        placement={placement}
        labelledBy="todo-due-heading"
        onClose={onCancel}
        onDismissRequest={requestClose}
        dismissOnBackdropClick={!saving}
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
            <Button
              type="submit"
              variant="primary"
              disabled={saving}
              data-testid="todo-due-confirm"
            >
              <Text
                variant="action"
                textId={isEdit ? "notes.todo.dialog.confirmSave" : "notes.todo.dialog.confirmMark"}
              />
            </Button>
          </div>
        </form>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
