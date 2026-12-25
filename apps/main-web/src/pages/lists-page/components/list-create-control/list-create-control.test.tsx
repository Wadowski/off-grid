// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../api/web-api-client.js";
import { ListCreateControl } from "./list-create-control.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webListsClient: { createList: vi.fn() },
}));
vi.mock("../../../../families/list-family-members.js", () => ({
  listFamilyMembers: vi.fn().mockResolvedValue([]),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

const Location = () => <span data-testid="location">{useLocation().pathname}</span>;

const renderControl = (view: string) =>
  render(
    <MemoryRouter>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <ListCreateControl
                view={view}
                phone={false}
                count={0}
                families={[{ id: "f1", name: "Kowalski" }]}
              />
              <Location />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

const createNamed = (title: string) => {
  fireEvent.click(screen.getByTestId("lists-new-list"));
  fireEvent.change(screen.getByTestId("new-list-title"), { target: { value: title } });
  fireEvent.click(screen.getByTestId("new-list-submit"));
};

describe("ListCreateControl", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.createList).mockReset();
  });

  it("creates a list of the family of the view and opens it", async () => {
    vi.mocked(webListsClient.createList).mockResolvedValue({
      id: "l1",
      listType: "general",
      ownerFamilyId: "f1",
    } as never);
    renderControl("family-f1");

    createNamed("Camping");

    await waitFor(() =>
      expect(screen.getByTestId("location")).toHaveTextContent("/lists/family-f1/l1"),
    );
    expect(webListsClient.createList).toHaveBeenCalledWith(
      { scope: "family", title: "Camping", listType: "general" },
      "f1",
    );
  });

  it("keeps the typed title and says so when the create fails", async () => {
    vi.mocked(webListsClient.createList).mockRejectedValue(new Error("500"));
    renderControl("all");

    createNamed("Camping");

    expect(await screen.findByText("Could not create the list. Try again.")).toBeInTheDocument();
    expect(screen.getByTestId("new-list-title")).toHaveValue("Camping");
  });
});
