// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../../../api/web-api-client.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import { FolderActionsMenu } from "./folder-actions-menu.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webNotesClient: { renameNoteFolder: vi.fn(), trashNoteFolder: vi.fn() },
}));

const folder = { id: "folder-1", name: "Recipes", parentId: null, noteCount: 2 } as never;

const renderMenu = () =>
  render(
    <ToastProvider placement="bottom-start">
      <FolderActionsMenu folder={folder} owner="personal" />
    </ToastProvider>,
  );

describe("FolderActionsMenu", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
    vi.mocked(webNotesClient.renameNoteFolder).mockReset();
    vi.mocked(webNotesClient.trashNoteFolder).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("opens the rename dialog with the current name", () => {
    renderMenu();

    fireEvent.click(screen.getByTestId("folder-actions-folder-1"));
    fireEvent.click(screen.getByTestId("folder-action-rename"));

    expect(screen.getByTestId("rename-folder-dialog")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Recipes")).toBeInTheDocument();
  });

  it("asks before moving the folder to the trash", () => {
    renderMenu();

    fireEvent.click(screen.getByTestId("folder-actions-folder-1"));
    fireEvent.click(screen.getByTestId("folder-action-trash"));

    expect(screen.getByText("Move this folder to the trash?")).toBeInTheDocument();
    expect(webNotesClient.trashNoteFolder).not.toHaveBeenCalled();
  });
});
