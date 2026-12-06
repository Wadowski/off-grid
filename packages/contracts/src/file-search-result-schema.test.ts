// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { fileSearchResultSchema } from "./file-search-result-schema.js";

describe("fileSearchResultSchema", () => {
  it("rejects a folder-shaped hit without a mime type or size", () => {
    const folderHit = {
      items: [
        {
          id: "33333333-3333-4333-8333-333333333333",
          driveId: "11111111-1111-4111-8111-111111111111",
          parentId: null,
          name: "Trips",
          isFolder: true,
          version: 1,
          createdAt: "2026-12-01T10:00:00.000Z",
          updatedAt: "2026-12-01T10:00:00.000Z",
          deletedAt: null,
          itemCount: 0,
        },
      ],
      nextCursor: null,
    };

    expect(fileSearchResultSchema.safeParse(folderHit).success).toBe(false);
  });
});
