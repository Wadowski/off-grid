// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileSchema } from "@offgrid/contracts";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  Drive,
  FileEntry,
  FileVersion,
  FileVersionsState,
  RegularFileEntry,
} from "../../../../../../files/types.js";
import { FileDetailsPanelActivity } from "./file-details-panel-activity.js";

vi.mock("../../../../../../files/use-file-version-authors.js", () => ({
  useFileVersionAuthors: () => (userId: string) => (userId === "ben" ? "Ben" : null),
}));

const DRIVE_ID = "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d" as Drive["id"];
const FILE_ID = "1e2f3a4b-5c6d-4e7f-8a9b-0c1d2e3f4a5b";

const FILE = fileSchema.parse({
  id: FILE_ID,
  driveId: DRIVE_ID,
  parentId: null,
  name: "Trip.pdf",
  version: 2,
  createdAt: "2026-03-01T08:00:00.000Z",
  updatedAt: "2026-03-04T05:06:07.000Z",
  deletedAt: null,
  isFolder: false,
  mimeType: "application/pdf",
  size: 2048,
  currentVersionId: "8a9b0c1d-2e3f-4a5b-8c6d-7e8f9a0b1c2d",
}) as RegularFileEntry;

const VERSION = (number: number, createdByUserId: string): FileVersion =>
  ({
    id: `8a9b0c1d-2e3f-4a5b-8c6d-7e8f9a0b1c${number}0`,
    fileId: FILE_ID as FileEntry["id"],
    number,
    size: 1024,
    mimeType: "application/pdf",
    createdByUserId,
    createdAt: `2026-03-0${number}T08:00:00.000Z`,
  }) as FileVersion;

const versionsState = (versions: readonly FileVersion[]): FileVersionsState => ({
  versions,
  status: "ready",
  errorTextId: null,
  refresh: vi.fn(async () => {}),
  refreshQuietly: vi.fn(async () => {}),
});

describe("FileDetailsPanelActivity", () => {
  afterEach(() => {
    cleanup();
  });

  it("lists the versions newest first with the name of who saved each", () => {
    render(
      <FileDetailsPanelActivity
        file={FILE}
        versions={versionsState([VERSION(1, "anna"), VERSION(2, "ben")])}
      />,
    );

    const rows = screen.getAllByTestId("file-activity-row");
    expect(rows[0]).toHaveTextContent("Ben saved version 2");
    expect(rows[1]).toHaveTextContent("A former member added the file");
  });

  it("shows the empty message when the file has no versions", () => {
    render(<FileDetailsPanelActivity file={FILE} versions={versionsState([])} />);

    expect(screen.getByText("No activity yet.")).toBeInTheDocument();
  });
});
