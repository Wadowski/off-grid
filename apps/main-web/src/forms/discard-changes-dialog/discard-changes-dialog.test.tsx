// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DiscardChangesDialog } from "./discard-changes-dialog.js";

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

const renderDialog = () => {
  const onKeepEditing = vi.fn();
  const onDiscard = vi.fn();
  render(<DiscardChangesDialog onKeepEditing={onKeepEditing} onDiscard={onDiscard} />);
  return { onKeepEditing, onDiscard };
};

describe("DiscardChangesDialog", () => {
  it("asks whether to discard the changes", () => {
    renderDialog();

    expect(screen.getByText("Discard changes?")).toBeInTheDocument();
    expect(screen.getByText("Your changes will be lost.")).toBeInTheDocument();
  });

  it("calls onKeepEditing when Keep editing is chosen", () => {
    const { onKeepEditing, onDiscard } = renderDialog();

    fireEvent.click(screen.getByTestId("discard-changes-keep-editing"));

    expect(onKeepEditing).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it("calls onDiscard when Discard is chosen", () => {
    const { onKeepEditing, onDiscard } = renderDialog();

    fireEvent.click(screen.getByTestId("discard-changes-confirm"));

    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(onKeepEditing).not.toHaveBeenCalled();
  });

  it("treats Escape as Keep editing", () => {
    const { onKeepEditing, onDiscard } = renderDialog();

    fireEvent(
      screen.getByTestId("discard-changes-dialog"),
      new Event("cancel", { cancelable: true }),
    );

    expect(onKeepEditing).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
    expect(screen.getByTestId("discard-changes-dialog")).toHaveAttribute("open");
  });
});
