// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RemoveLinkDialog } from "./remove-link-dialog.js";
import type { RemoveLinkDialogProps } from "./types.js";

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

const renderDialog = (overrides: Partial<RemoveLinkDialogProps> = {}) => {
  const props: RemoveLinkDialogProps = {
    title: "Dentist",
    narrow: false,
    pending: false,
    errorTextId: null,
    onCancel: vi.fn(),
    onConfirm: vi.fn(),
    ...overrides,
  };
  render(<RemoveLinkDialog {...props} />);
  return props;
};

describe("RemoveLinkDialog", () => {
  it("names the other end and says that the file and the event are kept", () => {
    renderDialog();

    expect(screen.getByRole("dialog", { name: "Remove link?" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "Dentist will no longer be linked here. The file and the event are not deleted.",
      ),
    ).toBeInTheDocument();
  });

  it("confirms only through the confirm action", () => {
    const props = renderDialog();

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    expect(props.onConfirm).toHaveBeenCalledOnce();
    expect(props.onCancel).not.toHaveBeenCalled();
  });

  it("cancels with the cancel button", () => {
    const props = renderDialog();

    fireEvent.click(screen.getByTestId("remove-link-cancel"));

    expect(props.onCancel).toHaveBeenCalledOnce();
    expect(props.onConfirm).not.toHaveBeenCalled();
  });

  it("reports cancel when Escape closes the dialog", () => {
    const props = renderDialog();

    fireEvent(screen.getByRole("dialog", { hidden: true }), new Event("close"));

    expect(props.onCancel).toHaveBeenCalledOnce();
  });

  it("marks the confirm action busy and ignores cancel while the removal is running", () => {
    const props = renderDialog({ pending: true });

    fireEvent.click(screen.getByTestId("remove-link-cancel"));

    expect(screen.getByTestId("remove-link-confirm")).toHaveAttribute("aria-busy", "true");
    expect(props.onCancel).not.toHaveBeenCalled();
  });

  it("shows the failure as an alert", () => {
    renderDialog({ errorTextId: "entityLinks.remove.errors.failed" });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The link could not be removed. Try again.",
    );
  });

  it("shows no alert before a failure", () => {
    renderDialog();

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
