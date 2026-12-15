// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteConfirm } from "./delete-confirm.js";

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
});

describe("DeleteConfirm", () => {
  it("opens as a bottom sheet on a phone", () => {
    render(
      <DeleteConfirm
        narrow
        deleting={false}
        failed={false}
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
      />,
    );

    expect(screen.getByTestId("delete-event-confirm")).toHaveClass("og-dialog-sheet");
  });

  it("asks before deleting and only the confirm action deletes", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <DeleteConfirm
        narrow={false}
        deleting={false}
        failed={false}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByText("Delete this event?")).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete event" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("closes on a backdrop click while not deleting", () => {
    const onCancel = vi.fn();
    render(
      <DeleteConfirm
        narrow
        deleting={false}
        failed={false}
        onCancel={onCancel}
        onConfirm={vi.fn()}
      />,
    );

    fireEvent.pointerDown(screen.getByTestId("delete-event-confirm"));
    fireEvent.click(screen.getByTestId("delete-event-confirm"));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("stays open on a backdrop click while deleting", () => {
    const onCancel = vi.fn();
    render(
      <DeleteConfirm narrow deleting failed={false} onCancel={onCancel} onConfirm={vi.fn()} />,
    );

    fireEvent.pointerDown(screen.getByTestId("delete-event-confirm"));
    fireEvent.click(screen.getByTestId("delete-event-confirm"));

    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByTestId("delete-event-confirm")).toHaveAttribute("open");
  });
});
