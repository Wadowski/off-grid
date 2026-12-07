// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FileListItem } from "./types.js";
import { toBrowsePickerRow } from "./to-browse-picker-row.js";

const folder = {
  id: "folder-1",
  driveId: "drive-1",
  name: "Trips",
  isFolder: true,
  itemCount: 4,
  updatedAt: "2026-01-02T10:00:00.000Z",
} as unknown as FileListItem;

const file = {
  id: "file-1",
  driveId: "drive-1",
  name: "Plan.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 2048,
  updatedAt: "2026-01-02T10:00:00.000Z",
} as unknown as FileListItem;

describe("toBrowsePickerRow", () => {
  it("maps a folder to a folder row with its item count", () => {
    expect(toBrowsePickerRow(folder)).toEqual({
      kind: "folder",
      id: "folder-1",
      name: "Trips",
      itemCount: 4,
    });
  });

  it("maps a file to a file row with its kind, size and date", () => {
    expect(toBrowsePickerRow(file)).toEqual({
      kind: "file",
      id: "file-1",
      driveId: "drive-1",
      name: "Plan.pdf",
      fileKind: "pdf",
      sizeBytes: 2048,
      modifiedAt: new Date("2026-01-02T10:00:00.000Z"),
      caption: null,
    });
  });
});
