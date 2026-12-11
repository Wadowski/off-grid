// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../../../api/web-api-client.js";
import { ToastProvider } from "../../../../toasts/toast-provider.js";
import { NotesTrashList } from "./notes-trash-list.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webNotesClient: {
    listNoteTrash: vi.fn(),
    restoreNote: vi.fn(),
    purgeNote: vi.fn(),
  },
}));

const trashedNote = (id: string, title: string) => ({
  id,
  title,
  excerpt: "",
  ownerFamilyId: null,
  ownerUserId: "user-1",
  folderId: null,
  color: null,
  pinned: false,
  archived: false,
  todo: false,
  todoDueOn: null,
  deletedAt: "2026-12-01T10:00:00.000Z",
  version: 1,
  tags: [],
  openTodoCount: 0,
  totalTodoCount: 0,
  access: "manage",
  shared: false,
  createdAt: "2026-11-02T10:00:00.000Z",
  updatedAt: "2026-12-01T10:00:00.000Z",
});

const renderList = () =>
  render(
    <ToastProvider placement="bottom-start">
      <NotesTrashList owner="personal" />
    </ToastProvider>,
  );

describe("NotesTrashList", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
    vi.mocked(webNotesClient.listNoteTrash).mockReset();
    vi.mocked(webNotesClient.restoreNote).mockReset();
    vi.mocked(webNotesClient.purgeNote).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("restores a trashed note from its row", async () => {
    vi.mocked(webNotesClient.listNoteTrash).mockResolvedValue({
      items: [trashedNote("note-1", "Gift ideas")],
      nextCursor: null,
    } as never);
    vi.mocked(webNotesClient.restoreNote).mockResolvedValue({} as never);
    renderList();

    const row = await screen.findByTestId("trash-note-row");
    fireEvent.click(within(row).getByTestId("trash-note-restore"));

    await waitFor(() =>
      expect(webNotesClient.restoreNote).toHaveBeenCalledWith("note-1", undefined),
    );
  });

  it("asks before deleting a note for good and says it cannot be undone", async () => {
    vi.mocked(webNotesClient.listNoteTrash).mockResolvedValue({
      items: [trashedNote("note-1", "Gift ideas")],
      nextCursor: null,
    } as never);
    renderList();

    fireEvent.click(await screen.findByTestId("trash-note-purge"));

    expect(screen.getByText(/This cannot be undone/)).toBeInTheDocument();
    expect(webNotesClient.purgeNote).not.toHaveBeenCalled();
  });

  it("deletes the note for good once confirmed", async () => {
    vi.mocked(webNotesClient.listNoteTrash).mockResolvedValue({
      items: [trashedNote("note-1", "Gift ideas")],
      nextCursor: null,
    } as never);
    vi.mocked(webNotesClient.purgeNote).mockResolvedValue(undefined as never);
    renderList();

    fireEvent.click(await screen.findByTestId("trash-note-purge"));
    fireEvent.click(screen.getByTestId("purge-note-confirm"));

    await waitFor(() => expect(webNotesClient.purgeNote).toHaveBeenCalledWith("note-1", undefined));
  });

  it("shows the empty state when the trash has no notes", async () => {
    vi.mocked(webNotesClient.listNoteTrash).mockResolvedValue({
      items: [],
      nextCursor: null,
    } as never);
    renderList();

    expect(await screen.findByText("No notes here yet")).toBeInTheDocument();
  });
});
