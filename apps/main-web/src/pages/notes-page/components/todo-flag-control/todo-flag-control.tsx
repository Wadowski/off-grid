// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { formatTodoDueDate } from "../../../../notes/format-todo-due-date.js";
import { useSetNoteTodo } from "../../../../notes/use-set-note-todo.js";
import { useToast } from "../../../../toasts/use-toast.js";
import { TodoDueDialog } from "./components/todo-due-dialog/todo-due-dialog.js";
import { todoFlagControlStyle } from "./styles.js";
import type { TodoFlagControlProps, TodoFlagDialogMode } from "./types.js";

export const TodoFlagControl = ({
  noteId,
  familyId,
  todo,
  todoDueOn,
  disabled,
  placement,
  openRequest,
  dialogOnly,
  onChanged,
}: TodoFlagControlProps) => {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const flag = useSetNoteTodo();
  const [dialog, setDialog] = useState<TodoFlagDialogMode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef(false);
  const saving = flag.status === "saving";

  useEffect(() => {
    if (dialog === null && returnFocus.current) {
      returnFocus.current = false;
      containerRef.current
        ?.querySelector<HTMLButtonElement>('[data-testid="todo-flag-button"]')
        ?.focus();
    }
  }, [dialog]);

  const handledRequest = useRef(openRequest);

  useEffect(() => {
    if (openRequest !== handledRequest.current) {
      handledRequest.current = openRequest;
      setDialog(todo ? "edit" : "mark");
    }
  }, [openRequest, todo]);

  const closeDialog = () => {
    returnFocus.current = true;
    setDialog(null);
  };

  const save = async (dueOn: string | null) => {
    const saved = await flag.set(noteId, familyId, dueOn);
    if (saved) {
      showToast({
        tone: "success",
        textId: dialog === "mark" ? "notes.todo.toast.marked" : "notes.todo.toast.dateSaved",
      });
      closeDialog();
      onChanged();
    }
  };

  const remove = async () => {
    const removed = await flag.clear(noteId, familyId);
    if (removed) {
      showToast({ tone: "success", textId: "notes.todo.toast.removed" });
      onChanged();
    } else {
      showToast({ tone: "error", textId: "notes.todo.saveFailed" });
    }
  };

  return (
    <div ref={containerRef} style={todoFlagControlStyle} data-testid="todo-flag-control">
      {dialogOnly ? null : (
        <>
          {todo ? (
            <>
              <Button
                type="button"
                variant="selected"
                size="icon"
                aria-pressed="true"
                aria-label={t("notes.todo.flag.remove")}
                disabled={disabled || saving}
                onClick={() => void remove()}
                data-testid="todo-flag-button"
              >
                <MaterialIcon name="flag" size="20px" color="currentColor" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={disabled || saving}
                onClick={() => setDialog("edit")}
                data-testid="todo-due-chip"
              >
                <Text
                  variant="caption"
                  textId={
                    todoDueOn === null ? "notes.todo.flag.addDate" : "notes.todo.flag.dueChip"
                  }
                  values={{
                    date: todoDueOn === null ? "" : formatTodoDueDate(todoDueOn, i18n.language),
                  }}
                />
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              ariaLabelTextId="notes.todo.flag.mark"
              disabled={disabled || saving}
              onClick={() => setDialog("mark")}
              data-testid="todo-flag-button"
            >
              <MaterialIcon name="flag" size="20px" color="currentColor" />
            </Button>
          )}
        </>
      )}
      {dialog === null ? null : (
        <TodoDueDialog
          mode={dialog}
          initialDueOn={todoDueOn}
          placement={placement}
          saving={saving}
          failed={flag.status === "failed"}
          onConfirm={(dueOn) => void save(dueOn)}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
};
