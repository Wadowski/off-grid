// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getInlineFileUrl, listDrives } from "../../../../files/files-api.js";
import { fetchFolderPage } from "../../../../files/fetch-folder-page.js";
import { CoverPickerDialog } from "./cover-picker-dialog.js";

vi.mock("../../../../files/files-api.js", () => ({
  getInlineFileUrl: vi.fn(),
  listDrives: vi.fn(),
}));
vi.mock("../../../../files/fetch-folder-page.js", () => ({ fetchFolderPage: vi.fn() }));

const itemNamed = (name: string, mimeType: string | null, isFolder = false) => ({
  id: name,
  name,
  mimeType,
  isFolder,
});

beforeEach(() => {
  vi.resetAllMocks();
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.mocked(getInlineFileUrl).mockResolvedValue("http://localhost/photo");
  vi.mocked(listDrives).mockResolvedValue([
    { id: "mine", familyId: null, name: "Personal" },
    { id: "family", familyId: "family-1", name: "Kowalski family" },
  ] as unknown as Awaited<ReturnType<typeof listDrives>>);
  vi.mocked(fetchFolderPage).mockResolvedValue({
    items: [
      itemNamed("Recipes", null, true),
      itemNamed("pizza.jpg", "image/jpeg"),
      itemNamed("menu.pdf", "application/pdf"),
    ],
    nextCursor: null,
  } as unknown as Awaited<ReturnType<typeof fetchFolderPage>>);
});

describe("CoverPickerDialog", () => {
  it("shows folders and supported images only, with who can see the photo", async () => {
    render(<CoverPickerDialog onPick={vi.fn()} onClose={vi.fn()} />);

    expect(await screen.findByRole("button", { name: "pizza.jpg" })).toBeInTheDocument();
    expect(screen.getByTestId("cover-picker-folder")).toHaveTextContent("Recipes");
    expect(screen.queryByText("menu.pdf")).not.toBeInTheDocument();
    expect(screen.getByTestId("meal-cover-notice")).toBeInTheDocument();
  });

  it("returns the selected photo", async () => {
    const onPick = vi.fn();
    render(<CoverPickerDialog onPick={onPick} onClose={vi.fn()} />);

    fireEvent.click(await screen.findByRole("button", { name: "pizza.jpg" }));
    fireEvent.click(screen.getByTestId("cover-picker-use"));

    expect(onPick).toHaveBeenCalledWith("pizza.jpg");
  });
});
