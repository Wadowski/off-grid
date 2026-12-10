// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FileSearchItem } from "../types.js";
import { toFileSearchResultItem } from "./to-file-search-result-item.js";

const FILE_HIT = {
  id: "file-1",
  driveId: "drive-1",
  name: "dentist-invoice.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 1200,
  updatedAt: "2026-12-01T10:00:00.000Z",
} as FileSearchItem;

const FOLDER_HIT = {
  id: "folder-1",
  driveId: "drive-1",
  name: "Tax 2026",
  isFolder: true,
  updatedAt: "2026-12-01T10:00:00.000Z",
  parentPath: ["Documents"],
} as FileSearchItem;

const TOP_LEVEL_FOLDER_HIT = {
  ...FOLDER_HIT,
  id: "folder-2",
  parentPath: [],
} as unknown as FileSearchItem;

describe("toFileSearchResultItem", () => {
  it("maps a file to its name, drive name, kind icon and file target", () => {
    expect(toFileSearchResultItem({ hit: FILE_HIT, driveName: "Family" })).toEqual({
      sourceId: "files",
      key: "files:file-1",
      title: "dentist-invoice.pdf",
      subtitle: { kind: "text", value: "Family" },
      iconKind: "pdf",
      target: { kind: "file", driveId: "drive-1", fileId: "file-1" },
    });
  });

  it("maps a folder to its parent path and folder target", () => {
    expect(toFileSearchResultItem({ hit: FOLDER_HIT, driveName: "Family" })).toMatchObject({
      key: "folders:folder-1",
      iconKind: "folder",
      subtitle: { kind: "inPath", path: "Documents" },
      target: { kind: "folder", driveId: "drive-1", folderId: "folder-1" },
    });
  });

  it("shows the drive name as the path of a top-level folder", () => {
    expect(
      toFileSearchResultItem({ hit: TOP_LEVEL_FOLDER_HIT, driveName: "Family" }).subtitle,
    ).toEqual({ kind: "inPath", path: "Family" });
  });
});
