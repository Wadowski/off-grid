// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSetNoteTodo } from "../../../../notes/use-set-note-todo.js";
import { useToast } from "../../../../toasts/use-toast.js";
import { TodoFlagControl } from "./todo-flag-control.js";
import type { TodoFlagControlProps } from "./types.js";

vi.mock("../../../../notes/use-set-note-todo.js", () => ({ useSetNoteTodo: vi.fn() }));
vi.mock("../../../../toasts/use-toast.js", () => ({ useToast: vi.fn() }));

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

const flag = {
  status: "idle" as "idle" | "saving" | "failed",
  errorTextId: null as "notes.todo.saveFailed" | null,
  set: vi.fn(async () => true),
  clear: vi.fn(async () => true),
};
const showToast = vi.fn();

const renderControl = (overrides: Partial<TodoFlagControlProps> = {}) => {
  const onChanged = vi.fn();
  render(
    <TodoFlagControl
      noteId="note-1"
      familyId={undefined}
      todo={false}
      todoDueOn={null}
      disabled={false}
      placement="center"
      openRequest={0}
      dialogOnly={false}
      onChanged={onChanged}
      {...overrides}
    />,
  );
  return { onChanged };
};

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  flag.status = "idle";
  flag.errorTextId = null;
  vi.mocked(useSetNoteTodo).mockReturnValue(flag as never);
  vi.mocked(useToast).mockReturnValue({ showToast } as never);
});

afterEach(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
  vi.clearAllMocks();
  cleanup();
});

describe("TodoFlagControl", () => {
  it("offers Mark as to-do for a note that is not a to-do, and opens the dialog", () => {
    renderControl();

    fireEvent.click(screen.getByRole("button", { name: "Mark as to-do" }));

    expect(screen.getByRole("dialog", { name: "Mark as to-do" })).toBeTruthy();
  });

  it("marks the note without an end date and reports the change", async () => {
    const { onChanged } = renderControl();

    fireEvent.click(screen.getByRole("button", { name: "Mark as to-do" }));
    fireEvent.click(screen.getByTestId("todo-due-confirm"));

    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1));
    expect(flag.set).toHaveBeenCalledWith("note-1", undefined, null);
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "notes.todo.toast.marked",
    });
  });

  it("removes the flag with one click and no dialog", async () => {
    const { onChanged } = renderControl({ todo: true, todoDueOn: "2026-12-20" });

    const toggle = screen.getByRole("button", { name: "Remove from to-do" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle);

    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1));
    expect(flag.clear).toHaveBeenCalledWith("note-1", undefined);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "notes.todo.toast.removed",
    });
  });

  it("shows the end date on the due chip and changes it from the dialog", async () => {
    const { onChanged } = renderControl({ todo: true, todoDueOn: "2026-12-20" });

    const chip = screen.getByTestId("todo-due-chip");
    expect(chip.textContent).toMatch(/20 Dec|Dec 20/);
    fireEvent.click(chip);
    screen.getByTestId("todo-due-input");
    fireEvent.click(screen.getByTestId("todo-due-confirm"));

    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1));
    expect(flag.set).toHaveBeenCalledWith("note-1", undefined, "2026-12-20");
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "notes.todo.toast.dateSaved",
    });
  });

  it("keeps the dialog open with the error when the save fails", async () => {
    flag.set.mockResolvedValueOnce(false);
    flag.status = "failed";
    vi.mocked(useSetNoteTodo).mockReturnValue(flag as never);
    const { onChanged } = renderControl();

    fireEvent.click(screen.getByRole("button", { name: "Mark as to-do" }));
    fireEvent.click(screen.getByTestId("todo-due-confirm"));

    await waitFor(() => expect(flag.set).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("alert")).toHaveTextContent("The to-do could not be saved. Try again.");
    expect(onChanged).not.toHaveBeenCalled();
  });

  it("disables the controls for a note the person cannot change", () => {
    renderControl({ disabled: true });

    expect(screen.getByRole("button", { name: "Mark as to-do" })).toBeDisabled();
  });
});
