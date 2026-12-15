// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFile, listFileLinks, listFileVersions } from "../../../../files/files-api.js";
import type { Drive, FileEntry, FileVersion } from "../../../../files/types.js";
import { UploadQueueProvider } from "../../../../uploads/index.js";
import { FileDetailsPanel } from "./file-details-panel.js";

vi.mock("../../../../files/files-api.js", () => ({
  getFile: vi.fn(),
  listFileVersions: vi.fn(async () => []),
  listFileLinks: vi.fn(async () => []),
  listDrives: vi.fn(async () => []),
}));

const DRIVE_ID = "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d" as Drive["id"];
const FOLDER_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];
const FILE_ID = "1e2f3a4b-5c6d-4e7f-8a9b-0c1d2e3f4a5b" as FileEntry["id"];
const VERSION_ID = "8a9b0c1d-2e3f-4a5b-8c6d-7e8f9a0b1c2d";

const REGULAR_FILE = {
  id: FILE_ID,
  driveId: DRIVE_ID,
  parentId: FOLDER_ID,
  name: "Trip.pdf",
  version: 3,
  createdAt: "2026-03-01T08:00:00.000Z",
  updatedAt: "2026-03-04T05:06:07.000Z",
  deletedAt: null,
  isFolder: false,
  mimeType: "application/pdf",
  size: 2048,
  currentVersionId: VERSION_ID,
};

const FOLDER_ENTRY = {
  id: FOLDER_ID,
  driveId: DRIVE_ID,
  parentId: null,
  name: "Photos",
  version: 1,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  deletedAt: null,
  isFolder: true,
  itemCount: 0,
};

const CURRENT_VERSION = {
  id: VERSION_ID,
  fileId: FILE_ID,
  number: 3,
  size: 2048,
  mimeType: "application/pdf",
  createdByUserId: "1e2f3a4b-5c6d-4e7f-8a9b-0c1d2e3f4a5b",
  createdAt: "2026-03-04T05:06:07.000Z",
} as FileVersion;
const OLDER_VERSION = {
  ...CURRENT_VERSION,
  id: "9b0c1d2e-3f4a-4b5c-9d7e-8f9a0b1c2d3e",
  number: 1,
  size: 1024,
  createdAt: "2026-03-01T08:00:00.000Z",
} as FileVersion;

const BREADCRUMBS = [
  { kind: "drive", id: DRIVE_ID, name: "Personal" },
  { kind: "folder", id: FOLDER_ID, name: "Photos" },
];

const OTHER_FILE_ID = "2f3a4b5c-6d7e-4f8a-9b0c-1d2e3f4a5b6c" as FileEntry["id"];

const OTHER_FILE = {
  ...REGULAR_FILE,
  id: OTHER_FILE_ID,
  name: "Zulu.pdf",
  currentVersionId: "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
};

const panelFor = (fileId: FileEntry["id"], onClose = vi.fn(), drives: Drive[] = []) => (
  <MemoryRouter>
    <UploadQueueProvider>
      <FileDetailsPanel
        onFileChanged={vi.fn()}
        onFileMoved={vi.fn()}
        drives={drives}
        changeCount={0}
        fileId={fileId}
        onClose={onClose}
      />
    </UploadQueueProvider>
  </MemoryRouter>
);

const renderPanel = (onClose = vi.fn()) => render(panelFor(FILE_ID, onClose));

const tabLabels = () =>
  within(screen.getByRole("group", { name: "File sections" }))
    .getAllByRole("button")
    .map((tab) => tab.textContent);

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

afterEach(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});

describe("FileDetailsPanel", () => {
  beforeEach(() => {
    vi.mocked(getFile).mockReset();
    vi.mocked(listFileVersions).mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
  });

  it("shows a loading state until the details arrive", () => {
    vi.mocked(getFile).mockReturnValue(new Promise(() => undefined) as never);

    renderPanel();

    expect(screen.getByTestId("file-details-panel-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByTestId("file-details-panel-name")).not.toBeInTheDocument();
  });

  it("shows the name, type, size, dates and location of the file", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();

    expect(await screen.findByTestId("file-details-property-type")).toHaveTextContent("PDF");
    expect(screen.getByTestId("file-details-panel-name")).toHaveTextContent("Trip.pdf");
    expect(screen.getByTestId("file-details-property-size")).toHaveTextContent("2.0 KB");
    expect(screen.getByTestId("file-details-property-modified")).toBeInTheDocument();
    expect(screen.getByTestId("file-details-property-created")).toBeInTheDocument();
    expect(screen.getByTestId("file-details-property-location")).toHaveTextContent(
      "Personal › Photos",
    );
  });

  it("shows no owner and no version row", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();

    await screen.findByTestId("file-details-panel-name");
    expect(screen.queryByText("Owner")).not.toBeInTheDocument();
    expect(screen.queryByTestId("file-details-property-version")).not.toBeInTheDocument();
  });

  it("labels the region with the file name once the details are ready", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();

    expect(await screen.findByRole("region", { name: "Trip.pdf" })).toBeInTheDocument();
  });

  it("shows the file actions once the details are ready and not while they load", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();

    expect(screen.queryByTestId("file-actions")).not.toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Preview" })).toBeInTheDocument();
  });

  it("shows no file actions when the details fail", async () => {
    vi.mocked(getFile).mockRejectedValue(new ApiError(404, "NOT_FOUND", "missing"));

    renderPanel();

    await screen.findByTestId("file-details-panel-error");
    expect(screen.queryByTestId("file-actions")).not.toBeInTheDocument();
  });

  it("shows a not-found message when the file no longer exists", async () => {
    vi.mocked(getFile).mockRejectedValue(new ApiError(404, "NOT_FOUND", "missing"));

    renderPanel();

    expect(await screen.findByTestId("file-details-panel-error")).toHaveTextContent(
      "This file or folder is no longer available.",
    );
  });

  it("shows an error and retries the request when the user asks", async () => {
    vi.mocked(getFile)
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();

    expect(await screen.findByTestId("file-details-panel-error")).toHaveTextContent(
      "Something went wrong. Try again.",
    );
    fireEvent.click(screen.getByTestId("file-details-panel-retry"));

    expect(await screen.findByTestId("file-details-panel-name")).toHaveTextContent("Trip.pdf");
    expect(getFile).toHaveBeenCalledTimes(2);
  });

  it("shows the folder message when the selected entry is a folder", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: FOLDER_ENTRY, breadcrumbs: [] } as never);

    renderPanel();

    expect(await screen.findByTestId("file-details-panel-error")).toHaveTextContent(
      "This is a folder, not a file.",
    );
  });

  it("calls onClose when the close button is pressed", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    const onClose = vi.fn();

    renderPanel(onClose);
    await screen.findByTestId("file-details-panel-name");
    fireEvent.click(screen.getByTestId("file-details-panel-close"));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape is pressed inside the panel", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    const onClose = vi.fn();

    renderPanel(onClose);
    await waitFor(() => expect(screen.getByTestId("file-details-panel-name")).toBeInTheDocument());
    fireEvent.keyDown(screen.getByTestId("file-details-panel"), { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it("shows the Details, Links and Activity tabs once the details are ready", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();

    await screen.findByRole("group", { name: "File sections" });
    await waitFor(() => expect(tabLabels()).toEqual(["Details", "Links", "Activity0"]));
  });

  it("shows no tabs while the details load or when they fail", async () => {
    vi.mocked(getFile).mockRejectedValue(new ApiError(404, "NOT_FOUND", "missing"));

    renderPanel();

    await screen.findByTestId("file-details-panel-error");
    expect(screen.queryByRole("group", { name: "File sections" })).not.toBeInTheDocument();
  });

  it("shows the empty Links text on the Links tab and no link count", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();
    fireEvent.click(await screen.findByTestId("segmented-option-links"));

    expect(await screen.findByTestId("file-links-empty")).toHaveTextContent("No linked items yet");
    expect(screen.queryByTestId("file-details-links-count")).not.toBeInTheDocument();
    expect(screen.queryByTestId("file-details-property-type")).not.toBeInTheDocument();
  });

  it("offers to link an item on the Links tab once the drive of the file is known", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    const personalDrive = { id: DRIVE_ID, familyId: null, name: "Personal" } as Drive;

    render(panelFor(FILE_ID, vi.fn(), [personalDrive]));
    fireEvent.click(await screen.findByTestId("segmented-option-links"));

    expect(await screen.findByRole("button", { name: "Link an entity" })).toBeInTheDocument();
  });

  it("does not offer to link an item while the drive of the file is not known", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);

    renderPanel();
    fireEvent.click(await screen.findByTestId("segmented-option-links"));

    await screen.findByTestId("file-links-empty");
    expect(screen.queryByRole("button", { name: "Link an entity" })).not.toBeInTheDocument();
  });

  it("lists the versions newest first on the Activity tab with the count beside it", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    vi.mocked(listFileVersions).mockResolvedValue([OLDER_VERSION, CURRENT_VERSION]);

    renderPanel();
    fireEvent.click(await screen.findByTestId("segmented-option-activity"));

    const rows = await screen.findAllByTestId("file-activity-row");
    expect(rows[0]).toHaveTextContent("saved version 3");
    expect(rows[1]).toHaveTextContent("added the file");
    expect(screen.queryByTestId("file-details-property-type")).not.toBeInTheDocument();
  });

  it("keeps the selected tab when another file is selected", async () => {
    vi.mocked(getFile).mockImplementation(
      (fileId: FileEntry["id"]) =>
        Promise.resolve({
          file: fileId === OTHER_FILE_ID ? OTHER_FILE : REGULAR_FILE,
          breadcrumbs: BREADCRUMBS,
        }) as never,
    );

    const { rerender } = renderPanel();
    fireEvent.click(await screen.findByTestId("segmented-option-links"));
    rerender(panelFor(OTHER_FILE_ID));

    expect(await screen.findByTestId("file-links-empty")).toBeInTheDocument();
    expect(screen.getByTestId("segmented-option-links")).toHaveAttribute("aria-pressed", "true");
  });

  it("lists the linked events on the Links tab and counts them on the tab", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    vi.mocked(listFileLinks).mockResolvedValue([
      {
        id: "link-1",
        end: { type: "calendar-event", id: "event-1", title: "Dentist" },
      },
    ] as never);

    renderPanel();
    await screen.findByTestId("segmented-option-links");
    await waitFor(() =>
      expect(screen.getByTestId("file-details-links-count")).toHaveTextContent("1"),
    );
    fireEvent.click(screen.getByTestId("segmented-option-links"));

    expect(await screen.findByTestId("entity-link-list")).toHaveTextContent("Dentist");
    expect(screen.queryByTestId("file-links-empty")).not.toBeInTheDocument();
  });

  it("shows the Links tab failure with a retry when the links cannot be loaded", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    vi.mocked(listFileLinks).mockRejectedValue(new Error("offline"));

    renderPanel();
    fireEvent.click(await screen.findByTestId("segmented-option-links"));

    expect(await screen.findByTestId("file-links-failed")).toHaveTextContent(
      "The links could not be loaded.",
    );
    expect(screen.queryByTestId("file-details-links-count")).not.toBeInTheDocument();
  });

  it("does not close the panel when Escape is pressed inside the delete version dialog", async () => {
    vi.mocked(getFile).mockResolvedValue({ file: REGULAR_FILE, breadcrumbs: BREADCRUMBS } as never);
    vi.mocked(listFileVersions).mockResolvedValue([CURRENT_VERSION, OLDER_VERSION]);
    const onClose = vi.fn();

    renderPanel(onClose);
    fireEvent.click(await screen.findByTestId("file-version-delete"));
    fireEvent.keyDown(await screen.findByTestId("delete-version-cancel"), { key: "Escape" });

    expect(onClose).not.toHaveBeenCalled();
  });
});
