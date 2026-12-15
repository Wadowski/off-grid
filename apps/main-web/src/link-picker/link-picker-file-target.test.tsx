// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webRelationsClient } from "../api/web-api-client.js";
import { ToastContext } from "../toasts/toast-context.js";
import * as filesApi from "../files/files-api.js";
import type { Drive, FileListItem, FileSearchHit, LinkableEvent } from "../files/types.js";
import { LinkPicker } from "./link-picker.js";

const EVENT_ID = "3c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f" as LinkableEvent["id"];
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;
const PERSONAL = {
  id: "drive-personal",
  familyId: null,
  name: "Personal vault",
} as unknown as Drive;
const FAMILY = { id: "drive-family", familyId: FAMILY_ID, name: "Home" } as unknown as Drive;
const OTHER = { id: "drive-other", familyId: "other-family", name: "Trips" } as unknown as Drive;

const file = (id: string, name: string) =>
  ({
    id,
    driveId: FAMILY.id,
    name,
    isFolder: false,
    mimeType: "application/pdf",
    size: 2048,
    updatedAt: "2026-01-02T10:00:00.000Z",
  }) as unknown as FileListItem;

const searchHit = (id: string, name: string) =>
  ({
    id,
    driveId: FAMILY.id,
    name,
    mimeType: "application/pdf",
    size: 2048,
    updatedAt: "2026-01-02T10:00:00.000Z",
  }) as unknown as FileSearchHit;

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
  vi.spyOn(filesApi, "listDrives").mockResolvedValue([PERSONAL, FAMILY, OTHER]);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});

const renderPicker = (linkedFileIds: ReadonlySet<string> = new Set()) => {
  const showToast = vi.fn(() => "toast-1");
  const onLinked = vi.fn();
  const onClose = vi.fn();
  render(
    <ToastContext.Provider value={{ showToast, dismissToast: vi.fn() }}>
      <LinkPicker
        subject={{ type: "calendar-event", id: EVENT_ID }}
        targetTypes={["file"]}
        familyId={FAMILY_ID}
        linkedIdsByType={{ "calendar-event": new Set(), file: linkedFileIds, note: new Set() }}
        onLinked={onLinked}
        onClose={onClose}
      />
    </ToastContext.Provider>,
  );
  return { showToast, onLinked, onClose };
};

const openFamilyDrive = async () => {
  fireEvent.click(await screen.findByTestId("link-picker-row-drive-family"));
};

describe("LinkPicker with a file target", () => {
  it("lists only the drives the event may use, and opens a drive to list its files", async () => {
    vi.spyOn(filesApi, "listDriveChildren").mockResolvedValue({
      items: [file("file-1", "Plan.pdf")],
      nextCursor: null,
    } as never);
    renderPicker();

    expect(await screen.findByTestId("link-picker-row-drive-personal")).toBeInTheDocument();
    expect(screen.getByText("Choose a drive")).toBeInTheDocument();
    expect(screen.queryByTestId("link-picker-row-drive-other")).not.toBeInTheDocument();
    await openFamilyDrive();

    expect(await screen.findByTestId("link-picker-row-file-1")).toHaveTextContent("Plan.pdf");
  });

  it("links the chosen file under the event family and closes after success", async () => {
    vi.spyOn(filesApi, "listDriveChildren").mockResolvedValue({
      items: [file("file-1", "Plan.pdf")],
      nextCursor: null,
    } as never);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { showToast, onLinked } = renderPicker();
    await openFamilyDrive();

    fireEvent.click(await screen.findByTestId("link-picker-row-file-1"));

    await waitFor(() => expect(onLinked).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith(
      { sourceType: "calendar-event", sourceId: EVENT_ID, targetType: "file", targetId: "file-1" },
      FAMILY_ID,
    );
    expect(showToast).toHaveBeenCalledTimes(1);
  });

  it("marks a file that is already linked and does not link it again", async () => {
    vi.spyOn(filesApi, "listDriveChildren").mockResolvedValue({
      items: [file("file-1", "Plan.pdf")],
      nextCursor: null,
    } as never);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    renderPicker(new Set(["file-1"]));
    await openFamilyDrive();

    const row = await screen.findByTestId("link-picker-row-file-1");
    expect(row).toHaveAttribute("data-linked", "true");
    expect(row).toHaveTextContent("Linked");
    fireEvent.click(row);

    expect(create).not.toHaveBeenCalled();
  });

  it("shows the empty folder text when the drive has no files", async () => {
    vi.spyOn(filesApi, "listDriveChildren").mockResolvedValue({
      items: [],
      nextCursor: null,
    } as never);
    renderPicker();
    await openFamilyDrive();

    expect(await screen.findByTestId("link-picker-empty")).toHaveTextContent(
      "No files in this folder",
    );
  });

  it("shows loading rows while the folder is loading", async () => {
    vi.spyOn(filesApi, "listDriveChildren").mockReturnValue(new Promise(() => undefined) as never);
    renderPicker();
    await openFamilyDrive();

    expect(await screen.findByTestId("link-picker-skeleton")).toBeInTheDocument();
  });

  it("loads the next page of a search, shows its own failure, and loads it again on retry", async () => {
    const search = vi
      .spyOn(filesApi, "searchFiles")
      .mockResolvedValueOnce({
        items: [searchHit("file-1", "Plan.pdf")],
        nextCursor: "next",
      } as never)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({
        items: [searchHit("file-2", "Plan final.pdf")],
        nextCursor: null,
      } as never);
    renderPicker();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "plan" } });

    fireEvent.click(await screen.findByTestId("link-picker-load-more"));
    expect(await screen.findByTestId("link-picker-load-more-failed")).toHaveTextContent(
      "Files could not be loaded",
    );
    expect(screen.getByTestId("link-picker-row-file-1")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("link-picker-load-more"));
    expect(await screen.findByTestId("link-picker-row-file-2")).toBeInTheDocument();
    expect(screen.getByTestId("link-picker-row-file-1")).toBeInTheDocument();
    expect(screen.queryByTestId("link-picker-load-more")).not.toBeInTheDocument();
    expect(search).toHaveBeenLastCalledWith(expect.objectContaining({ q: "plan", cursor: "next" }));
  });

  it("shows a failed list with a retry that loads the folder again", async () => {
    const children = vi
      .spyOn(filesApi, "listDriveChildren")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ items: [file("file-1", "Plan.pdf")], nextCursor: null } as never);
    renderPicker();
    await openFamilyDrive();

    fireEvent.click(await screen.findByTestId("link-picker-retry"));

    expect(await screen.findByTestId("link-picker-row-file-1")).toBeInTheDocument();
    expect(children).toHaveBeenCalledTimes(2);
  });

  it("loads the next page of a folder and shows its own failure text", async () => {
    vi.spyOn(filesApi, "listDriveChildren")
      .mockResolvedValueOnce({ items: [file("file-1", "Plan.pdf")], nextCursor: "next" } as never)
      .mockRejectedValueOnce(new Error("offline"));
    renderPicker();
    await openFamilyDrive();

    fireEvent.click(await screen.findByTestId("link-picker-load-more"));

    expect(await screen.findByTestId("link-picker-load-more-failed")).toHaveTextContent(
      "Files could not be loaded",
    );
    expect(screen.getByTestId("link-picker-row-file-1")).toBeInTheDocument();
  });

  it("shows the fixed not-found text without the file name when the link is refused", async () => {
    vi.spyOn(filesApi, "listDriveChildren").mockResolvedValue({
      items: [file("file-1", "Plan.pdf")],
      nextCursor: null,
    } as never);
    vi.spyOn(webRelationsClient, "createCrossEntityLink").mockRejectedValue(
      new ApiError(404, "NOT_FOUND", "x"),
    );
    const { onLinked } = renderPicker();
    await openFamilyDrive();

    fireEvent.click(await screen.findByTestId("link-picker-row-file-1"));

    const alert = await screen.findByTestId("link-picker-error");
    expect(alert).toHaveTextContent("That item can no longer be found.");
    expect(alert).not.toHaveTextContent("Plan.pdf");
    expect(onLinked).not.toHaveBeenCalled();
  });
});
