// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { fileSearchResultSchema } from "./file-search-result-schema.js";

const DRIVE_ID = "11111111-1111-4111-8111-111111111111";
const FOLDER_ID = "33333333-3333-4333-8333-333333333333";

const fileHit = {
  id: "44444444-4444-4444-8444-444444444444",
  driveId: DRIVE_ID,
  name: "Plan.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 10,
  updatedAt: "2026-12-01T10:00:00.000Z",
};

const folderHit = {
  id: FOLDER_ID,
  driveId: DRIVE_ID,
  name: "Trips",
  isFolder: true,
  updatedAt: "2026-12-01T10:00:00.000Z",
  parentPath: ["Documents", "Travel"],
};

describe("fileSearchResultSchema", () => {
  it("accepts a file hit and a folder hit with its parent path", () => {
    expect(
      fileSearchResultSchema.parse({ items: [fileHit, folderHit], nextCursor: null }).items,
    ).toEqual([fileHit, folderHit]);
  });

  it("rejects a folder hit without a parent path", () => {
    expect(
      fileSearchResultSchema.safeParse({
        items: [{ ...folderHit, parentPath: undefined }],
        nextCursor: null,
      }).success,
    ).toBe(false);
  });

  it("rejects a file hit without a mime type", () => {
    expect(
      fileSearchResultSchema.safeParse({
        items: [{ ...fileHit, mimeType: undefined }],
        nextCursor: null,
      }).success,
    ).toBe(false);
  });
});
