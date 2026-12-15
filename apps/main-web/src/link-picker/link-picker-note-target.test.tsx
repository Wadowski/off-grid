// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient, webRelationsClient } from "../api/web-api-client.js";
import { ToastContext } from "../toasts/toast-context.js";
import type { Drive, LinkableEvent } from "../files/types.js";
import type { NoteListItem, NotesListPage } from "../notes/types.js";
import { LinkPicker } from "./link-picker.js";

const FILE_ID = "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d" as LinkableEvent["id"];
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

vi.mock("../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "me" } }),
}));

const note = (id: string, title: string) =>
  ({ id, title, ownerUserId: "me", ownerFamilyId: null }) as unknown as NoteListItem;

const page = (items: NoteListItem[], nextCursor: string | null = null): NotesListPage =>
  ({ items, nextCursor }) as unknown as NotesListPage;

beforeEach(() => {
  vi.spyOn(webNotesClient, "listSharedWithMe").mockResolvedValue({ groups: [] } as never);
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderPicker = (
  linkedIds: ReadonlySet<string> = new Set(),
  familyId: Drive["familyId"] = FAMILY_ID,
) => {
  const showToast = vi.fn(() => "toast-1");
  const onLinked = vi.fn();
  const onClose = vi.fn();
  render(
    <ToastContext.Provider value={{ showToast, dismissToast: vi.fn() }}>
      <LinkPicker
        subject={{ type: "file", id: FILE_ID }}
        targetTypes={["note"]}
        familyId={familyId}
        linkedIdsByType={{ "calendar-event": new Set(), file: new Set(), note: linkedIds }}
        onLinked={onLinked}
        onClose={onClose}
      />
    </ToastContext.Provider>,
  );
  return { showToast, onLinked, onClose };
};

describe("LinkPicker with a note target", () => {
  it("lists the notes of the family and marks the ones already linked", async () => {
    const list = vi
      .spyOn(webNotesClient, "listNotes")
      .mockResolvedValue(page([note("note-1", "Trip plan"), note("note-2", "Groceries")]));
    renderPicker(new Set(["note-2"]));

    expect(await screen.findByTestId("link-picker-row-note-1")).toHaveTextContent("Trip plan");
    expect(screen.getByTestId("link-picker-row-note-2")).toHaveAttribute("data-linked", "true");
    expect(list).toHaveBeenCalledWith(expect.anything(), FAMILY_ID);
  });

  it("links the chosen note under the family of the file and closes after success", async () => {
    vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page([note("note-1", "Trip plan")]));
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { showToast, onLinked } = renderPicker();

    fireEvent.click(await screen.findByTestId("link-picker-row-note-1"));

    await waitFor(() => expect(onLinked).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith(
      { sourceType: "file", sourceId: FILE_ID, targetType: "note", targetId: "note-1" },
      FAMILY_ID,
    );
    expect(showToast).toHaveBeenCalledTimes(1);
  });

  it("lists the personal notes when the file is in the personal drive", async () => {
    const list = vi
      .spyOn(webNotesClient, "listNotes")
      .mockResolvedValue(page([note("note-3", "Diary")]));
    renderPicker(new Set(), null);

    expect(await screen.findByTestId("link-picker-row-note-3")).toHaveTextContent("Diary");
    expect(list).toHaveBeenCalledWith(expect.anything(), undefined);
  });

  it("says there are no notes when the list is empty", async () => {
    vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page([]));
    renderPicker();

    expect(await screen.findByTestId("link-picker-empty")).toBeInTheDocument();
  });

  it("lists the notes shared with edit access under the sharer and leaves out view access", async () => {
    vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page([]));
    vi.spyOn(webNotesClient, "listSharedWithMe").mockResolvedValue({
      groups: [
        {
          sharedByUserId: "user-anna",
          sharedByDisplayName: "Anna",
          notes: [
            { id: "shared-1", title: "Packing list", accessType: "edit" },
            { id: "shared-2", title: "Diary", accessType: "view" },
          ],
        },
      ],
    } as never);
    renderPicker();

    expect(await screen.findByTestId("link-picker-row-shared-1")).toHaveTextContent("Packing list");
    expect(screen.getByText("Shared by Anna")).toBeInTheDocument();
    expect(screen.queryByTestId("link-picker-row-shared-2")).not.toBeInTheDocument();
    expect(screen.queryByTestId("link-picker-empty")).not.toBeInTheDocument();
  });

  it("links a shared note under the family of the file", async () => {
    vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page([]));
    vi.spyOn(webNotesClient, "listSharedWithMe").mockResolvedValue({
      groups: [
        {
          sharedByUserId: "user-anna",
          sharedByDisplayName: "Anna",
          notes: [{ id: "shared-1", title: "Packing list", accessType: "edit" }],
        },
      ],
    } as never);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { onLinked } = renderPicker();

    fireEvent.click(await screen.findByTestId("link-picker-row-shared-1"));

    await waitFor(() => expect(onLinked).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith(
      { sourceType: "file", sourceId: FILE_ID, targetType: "note", targetId: "shared-1" },
      FAMILY_ID,
    );
  });

  it("shows an alert with a retry when the shared notes cannot be loaded", async () => {
    vi.spyOn(webNotesClient, "listNotes").mockResolvedValue(page([note("note-1", "Trip plan")]));
    const shared = vi
      .spyOn(webNotesClient, "listSharedWithMe")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ groups: [] } as never);
    renderPicker();

    expect(await screen.findByText("Shared notes could not be loaded")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("link-picker-retry"));

    await waitFor(() => expect(shared).toHaveBeenCalledTimes(2));
    expect(screen.queryByText("Shared notes could not be loaded")).not.toBeInTheDocument();
  });

  it("shows an alert with a retry when the notes cannot be loaded", async () => {
    const list = vi
      .spyOn(webNotesClient, "listNotes")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(page([note("note-1", "Trip plan")]));
    renderPicker();

    expect(await screen.findByTestId("link-picker-failed")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("link-picker-retry"));

    expect(await screen.findByTestId("link-picker-row-note-1")).toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
  });
});
