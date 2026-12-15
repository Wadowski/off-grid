// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { breadcrumbSchema, driveIdSchema, fileSchema } from "@offgrid/contracts";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { listFileLinks } from "../../../../files/files-api.js";
import type { FileDetailsScreenState, RegularFileEntry } from "../../../../files/types.js";
import { UploadQueueProvider } from "../../../../uploads/index.js";
import { FileDetailsReady } from "./file-details-ready.js";

vi.mock("../../../../files/files-api.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../files/files-api.js")>()),
  listFileLinks: vi.fn(async () => []),
}));

const DRIVE_ID = driveIdSchema.parse("3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d");
const PHOTOS_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a";
const FILE_ID = "9b0c1d2e-3f4a-4b5c-8d6e-7f8a9b0c1d2e";

const noop = async () => {};

const fileDetailsScreenFixture = (
  overrides: Partial<FileDetailsScreenState> = {},
): FileDetailsScreenState => ({
  details: {
    file: null,
    breadcrumbs: [],
    status: "loading",
    errorTextId: null,
    refresh: noop,
    refreshQuietly: noop,
  },
  versions: {
    versions: [],
    status: "ready",
    errorTextId: null,
    refresh: noop,
    refreshQuietly: noop,
  },
  drive: {
    id: DRIVE_ID,
    familyId: null,
    name: "Personal",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  drivesStatus: "ready",
  members: [],
  membersStatus: "ready",
  refreshMembers: noop,
  viewer: {
    id: "1e2f3a4b-5c6d-4e7f-8a9b-0c1d2e3f4a5b",
    email: "anna@example.test",
    displayName: "Anna",
    instanceRole: "user",
  },
  ...overrides,
});

const nestedFile = () =>
  fileSchema.parse({
    id: FILE_ID,
    driveId: DRIVE_ID,
    parentId: PHOTOS_ID,
    name: "Beach.jpg",
    version: 2,
    createdAt: "2026-03-01T08:00:00.000Z",
    updatedAt: "2026-03-04T05:06:07.000Z",
    deletedAt: null,
    isFolder: false,
    mimeType: "image/jpeg",
    size: 2048,
    currentVersionId: "8a9b0c1d-2e3f-4a5b-8c6d-7e8f9a0b1c2d",
  }) as RegularFileEntry;

const BREADCRUMBS = [
  breadcrumbSchema.parse({ kind: "drive", id: DRIVE_ID, name: "Personal" }),
  breadcrumbSchema.parse({ kind: "folder", id: PHOTOS_ID, name: "Photos" }),
];

const renderReady = (file: RegularFileEntry) =>
  render(
    <MemoryRouter>
      <UploadQueueProvider>
        <FileDetailsReady
          file={file}
          breadcrumbs={BREADCRUMBS}
          backTarget={null}
          screen={fileDetailsScreenFixture()}
        />
      </UploadQueueProvider>
    </MemoryRouter>,
  );

describe("FileDetailsReady", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the file name, its properties and a location link to the folder above", () => {
    render(
      <MemoryRouter>
        <UploadQueueProvider>
          <FileDetailsReady
            file={nestedFile()}
            breadcrumbs={BREADCRUMBS}
            backTarget={{ to: `/files/${DRIVE_ID}/folder/${PHOTOS_ID}`, name: "Photos" }}
            screen={fileDetailsScreenFixture()}
          />
        </UploadQueueProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId("file-details-name")).toHaveTextContent("Beach.jpg");
    expect(screen.getByTestId("file-details-property-type")).toHaveTextContent("Image");
    expect(screen.getByTestId("file-details-property-version")).toHaveTextContent("Version 2");
    expect(screen.getByTestId("file-details-location")).toHaveTextContent("Personal › Photos");
    expect(screen.getByTestId("file-details-location")).toHaveAttribute(
      "href",
      `/files/${DRIVE_ID}/folder/${PHOTOS_ID}`,
    );
  });
  it("shows the versions section on the details tab after who has access", () => {
    render(
      <MemoryRouter>
        <UploadQueueProvider>
          <FileDetailsReady
            file={nestedFile()}
            breadcrumbs={BREADCRUMBS}
            backTarget={null}
            screen={fileDetailsScreenFixture()}
          />
        </UploadQueueProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId("file-versions-section")).toBeInTheDocument();
  });

  it("shows the Download and Preview actions of an image on the details tab", () => {
    renderReady(nestedFile());

    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Preview" })).toBeInTheDocument();
  });

  it("keeps the actions when the Activity tab is selected", () => {
    renderReady(nestedFile());

    fireEvent.click(screen.getByTestId("segmented-option-activity"));

    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Preview" })).toBeInTheDocument();
  });

  it("shows the Links tab with no linked items yet and hides the properties", async () => {
    renderReady(nestedFile());

    fireEvent.click(screen.getByTestId("segmented-option-links"));

    expect(await screen.findByTestId("file-links-empty")).toHaveTextContent("No linked items yet");
    expect(screen.queryByTestId("file-details-property-type")).not.toBeInTheDocument();
  });

  it("offers to link an item on the Links tab", async () => {
    renderReady(nestedFile());

    fireEvent.click(screen.getByTestId("segmented-option-links"));

    expect(await screen.findByRole("button", { name: "Link an entity" })).toBeInTheDocument();
  });

  it("does not offer to link an item while the drive of the file is not loaded", async () => {
    render(
      <MemoryRouter>
        <UploadQueueProvider>
          <FileDetailsReady
            file={nestedFile()}
            breadcrumbs={[]}
            backTarget={null}
            screen={fileDetailsScreenFixture({ drive: null })}
          />
        </UploadQueueProvider>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId("segmented-option-links"));

    await screen.findByTestId("file-links-empty");
    expect(screen.queryByRole("button", { name: "Link an entity" })).not.toBeInTheDocument();
  });

  it("lists the linked events on the Links tab and counts them on the tab", async () => {
    vi.mocked(listFileLinks).mockResolvedValue([
      { id: "link-1", end: { type: "calendar-event", id: "event-1", title: "Dentist" } },
    ] as never);
    renderReady(nestedFile());

    await waitFor(() =>
      expect(screen.getByTestId("file-details-links-count")).toHaveTextContent("1"),
    );
    fireEvent.click(screen.getByTestId("segmented-option-links"));

    expect(screen.getByTestId("entity-link-list")).toHaveTextContent("Dentist");
  });

  it("offers no Preview for a file that cannot be previewed", () => {
    renderReady({ ...nestedFile(), name: "Notes.txt", mimeType: "text/plain" });

    expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Preview" })).not.toBeInTheDocument();
  });
});
