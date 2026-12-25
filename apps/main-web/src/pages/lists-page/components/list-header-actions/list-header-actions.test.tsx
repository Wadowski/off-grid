// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../api/web-api-client.js";
import { ListHeaderActions } from "./list-header-actions.js";

const showToast = vi.fn();

vi.mock("../../../../api/web-api-client.js", () => ({ webListsClient: { trashList: vi.fn() } }));
vi.mock("../../../../toasts/use-toast.js", () => ({ useToast: () => ({ showToast }) }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

const renderActions = () =>
  render(
    <MemoryRouter initialEntries={["/lists/shopping/l1"]}>
      <Routes>
        <Route
          path="/lists/:view/:listId"
          element={<ListHeaderActions listId="l1" ownerFamilyId={null} ownerName={null} />}
        />
        <Route path="/lists/:view" element={<div data-testid="collection" />} />
      </Routes>
    </MemoryRouter>,
  );

const confirmTrash = () => {
  fireEvent.click(screen.getByTestId("list-actions"));
  fireEvent.click(screen.getByTestId("list-action-trash"));
  fireEvent.click(screen.getByTestId("delete-list-confirm"));
};

describe("ListHeaderActions", () => {
  beforeEach(() => {
    showToast.mockReset();
    vi.mocked(webListsClient.trashList).mockReset();
  });

  afterEach(cleanup);

  it("moves the list to the trash after a confirmation and leaves the detail", async () => {
    vi.mocked(webListsClient.trashList).mockResolvedValue({} as never);
    renderActions();

    confirmTrash();

    expect(await screen.findByTestId("collection")).toBeInTheDocument();
    expect(webListsClient.trashList).toHaveBeenCalledWith("l1");
    expect(showToast).toHaveBeenCalledWith({ tone: "success", textId: "lists.actions.trashed" });
  });

  it("keeps the dialog open and says so when the trash fails", async () => {
    vi.mocked(webListsClient.trashList).mockRejectedValue(new TypeError("offline"));
    renderActions();

    confirmTrash();

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith({
        tone: "error",
        textId: "lists.actions.trashFailed",
      }),
    );
    expect(screen.getByTestId("delete-list-dialog")).toBeInTheDocument();
  });
});
