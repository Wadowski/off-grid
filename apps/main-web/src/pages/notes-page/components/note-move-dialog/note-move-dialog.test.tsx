// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../../../api/web-api-client.js";
import { toMoveTargets } from "../../../../notes/to-move-targets.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import { NoteMoveDialog } from "./note-move-dialog.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webNotesClient: { moveNote: vi.fn() },
}));

const home = { id: "family-1", name: "Home" };
const sections = toMoveTargets(
  { owner: "personal", folderId: null },
  [],
  [{ family: home, folders: [] }],
);

const renderDialog = (onMoved = vi.fn()) =>
  render(
    <ToastProvider placement="bottom-start">
      <NoteMoveDialog
        noteId="note-1"
        title="Gift ideas"
        source={{ owner: "personal", folderId: null }}
        sections={sections}
        narrow={false}
        onCancel={vi.fn()}
        onMoved={onMoved}
      />
    </ToastProvider>,
  );

describe("NoteMoveDialog", () => {
  beforeEach(() => {
    vi.mocked(webNotesClient.moveNote).mockReset();
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  afterEach(() => {
    cleanup();
  });

  it("keeps move disabled until a different place is chosen", () => {
    renderDialog();

    expect(screen.getByTestId("note-move-submit")).toBeDisabled();
    fireEvent.click(screen.getByTestId("note-move-no-folder-personal"));
    expect(screen.getByTestId("note-move-submit")).toBeDisabled();
  });

  it("shows the copy notice when the chosen owner is another owner", () => {
    renderDialog();

    fireEvent.click(screen.getByTestId("note-move-no-folder-family-1"));

    expect(screen.getByTestId("note-move-submit")).toBeEnabled();
    expect(screen.getByText(/copied to the other owner/)).toBeInTheDocument();
  });

  it("moves the note into the family and reports the copy", async () => {
    vi.mocked(webNotesClient.moveNote).mockResolvedValue({
      note: { id: "note-2" },
      crossOwnerNotice: true,
    } as never);
    const onMoved = vi.fn();
    renderDialog(onMoved);

    fireEvent.click(screen.getByTestId("note-move-no-folder-family-1"));
    fireEvent.click(screen.getByTestId("note-move-submit"));

    await waitFor(() =>
      expect(webNotesClient.moveNote).toHaveBeenCalledWith(
        "note-1",
        { scope: "family", folderId: null },
        "family-1",
      ),
    );
    await waitFor(() =>
      expect(onMoved).toHaveBeenCalledWith({ owner: "family-1", folderId: null }, "note-2"),
    );
  });
});
