// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { NewFolderDialog } from "./new-folder-dialog.js";

const DIALOG_TEST_ID = "shared-new-folder-dialog";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
    this.querySelector<HTMLElement>("input, button, [tabindex]")?.focus();
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  cleanup();
});

const renderDialog = (create: (name: string) => Promise<boolean>) => {
  const onClose = vi.fn();
  render(
    <NewFolderDialog
      status="idle"
      errorTextId={null}
      create={create}
      onClose={onClose}
      testId={DIALOG_TEST_ID}
      headingId="shared-new-folder-heading"
    />,
  );
  return { onClose };
};

const submitName = async (name: string) => {
  fireEvent.change(screen.getByTestId("new-folder-name"), { target: { value: name } });
  fireEvent.click(screen.getByTestId("new-folder-submit"));
  await act(async () => {
    await Promise.resolve();
  });
};

describe("NewFolderDialog", () => {
  it("stays open when the create reports a failure", async () => {
    const create = vi.fn().mockResolvedValue(false);
    renderDialog(create);

    await submitName("Holiday");

    expect(create).toHaveBeenCalledWith("Holiday");
    expect(screen.getByTestId(DIALOG_TEST_ID)).toHaveAttribute("open");
  });

  it("closes when the create reports a success", async () => {
    const create = vi.fn().mockResolvedValue(true);
    renderDialog(create);

    await submitName("Holiday");

    await waitFor(() => expect(screen.getByTestId(DIALOG_TEST_ID)).not.toHaveAttribute("open"));
  });
});
