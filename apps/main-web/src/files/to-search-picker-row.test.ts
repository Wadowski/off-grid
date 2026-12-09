// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FileSearchHit } from "./types.js";
import { toSearchPickerRow } from "./to-search-picker-row.js";

const hit = {
  id: "file-1",
  driveId: "drive-1",
  name: "Plan.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 2048,
  updatedAt: "2026-01-02T10:00:00.000Z",
} as unknown as FileSearchHit;

describe("toSearchPickerRow", () => {
  it("maps a search hit to a file row captioned with its drive", () => {
    expect(toSearchPickerRow(hit, "Personal vault")).toEqual({
      kind: "file",
      id: "file-1",
      driveId: "drive-1",
      name: "Plan.pdf",
      fileKind: "pdf",
      sizeBytes: 2048,
      modifiedAt: new Date("2026-01-02T10:00:00.000Z"),
      caption: "Personal vault",
    });
  });
});
