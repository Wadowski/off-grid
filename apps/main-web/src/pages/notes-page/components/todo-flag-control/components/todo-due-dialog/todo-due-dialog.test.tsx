// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TodoDueDialog } from "./todo-due-dialog.js";
import type { TodoDueDialogProps } from "./types.js";

const renderDialog = (overrides: Partial<TodoDueDialogProps> = {}) => {
  const props: TodoDueDialogProps = {
    mode: "mark",
    initialDueOn: null,
    placement: "center",
    saving: false,
    failed: false,
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
  render(<TodoDueDialog {...props} />);
  return props;
};

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
  cleanup();
});

describe("TodoDueDialog", () => {

  it("names the dialog and offers an optional end date with a hint", () => {
    renderDialog();

    expect(screen.getByRole("dialog", { name: "Mark as to-do" })).toBeTruthy();
    expect(screen.getByLabelText("End date (optional)")).toBeTruthy();
    expect(screen.getByText("Leave empty for no end date.")).toBeTruthy();
  });

  it("confirms without a date when the field is left empty", () => {
    const { onConfirm } = renderDialog();

    screen.getByTestId("todo-due-confirm").click();

    expect(onConfirm).toHaveBeenCalledWith(null);
  });

  it("confirms with the chosen date", () => {
    const { onConfirm } = renderDialog();

    fireEvent.change(screen.getByTestId("todo-due-input"), { target: { value: "2026-12-20" } });
    screen.getByTestId("todo-due-confirm").click();

    expect(onConfirm).toHaveBeenCalledWith("2026-12-20");
  });

  it("titles the edit mode as a change of the end date and keeps the saved date", () => {
    const { onConfirm } = renderDialog({ mode: "edit", initialDueOn: "2026-12-20" });

    expect(screen.getByRole("dialog", { name: "Change end date" })).toBeTruthy();
    expect(screen.getByTestId("todo-due-input")).toHaveValue("2026-12-20");
    screen.getByRole("button", { name: "Save" }).click();

    expect(onConfirm).toHaveBeenCalledWith("2026-12-20");
  });

  it("closes without a call on Cancel", () => {
    const { onConfirm, onCancel } = renderDialog();

    screen.getByTestId("todo-due-cancel").click();

    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("shows the error in an alert and keeps the chosen date", () => {
    renderDialog({ failed: true });

    expect(screen.getByRole("alert")).toHaveTextContent("The to-do could not be saved. Try again.");
  });

  it("disables the confirm button while the save is running", () => {
    renderDialog({ saving: true });

    expect(screen.getByTestId("todo-due-confirm")).toBeDisabled();
  });
});
