// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { NewListDialog } from "./new-list-dialog.js";

vi.mock("../../api/web-api-client.js", () => ({ webListsClient: { createList: vi.fn() } }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

const renderDialog = () => {
  const onCreated = vi.fn();
  const onClose = vi.fn();
  render(
    <NewListDialog
      families={[]}
      defaults={{ listType: "general", familyId: null }}
      narrow={false}
      onCreated={onCreated}
      onClose={onClose}
    />,
  );
  return { onCreated, onClose };
};

const submitName = (name: string) => {
  fireEvent.change(screen.getByTestId("new-list-name"), { target: { value: name } });
  fireEvent.click(screen.getByTestId("new-list-submit"));
};

describe("NewListDialog", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.createList).mockReset();
  });

  afterEach(cleanup);

  it("hands the new list over and closes", async () => {
    vi.mocked(webListsClient.createList).mockResolvedValue({ id: "l1" } as never);
    const { onCreated } = renderDialog();

    submitName("Groceries");

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ id: "l1" }));
    expect(screen.getByTestId("new-list-dialog")).not.toHaveAttribute("open");
  });

  it("stays open with the typed name when creating fails", async () => {
    vi.mocked(webListsClient.createList).mockRejectedValue(new TypeError("offline"));
    const { onCreated } = renderDialog();

    submitName("Groceries");

    expect(await screen.findByText("Could not create the list. Try again.")).toBeInTheDocument();
    expect(screen.getByTestId("new-list-name")).toHaveValue("Groceries");
    expect(onCreated).not.toHaveBeenCalled();
  });

  it("asks before discarding a typed name on a backdrop click", () => {
    renderDialog();
    fireEvent.change(screen.getByTestId("new-list-name"), { target: { value: "Groceries" } });

    fireEvent.pointerDown(screen.getByTestId("new-list-dialog"));
    fireEvent.click(screen.getByTestId("new-list-dialog"));

    expect(screen.getByTestId("discard-changes-dialog")).toBeInTheDocument();
  });
});
