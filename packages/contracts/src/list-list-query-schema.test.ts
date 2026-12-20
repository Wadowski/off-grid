// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { listCountsSchema } from "./list-counts-schema.js";
import { listListQuerySchema } from "./list-list-query-schema.js";

describe("listListQuerySchema", () => {
  it("trims the filter and defaults the trashed flag to false", () => {
    expect(listListQuerySchema.parse({ q: "  books " })).toMatchObject({
      q: "books",
      trashed: false,
      sort: "updated",
    });
  });

  it("accepts a sort by title, a family id and the trashed flag", () => {
    const familyId = "7d0b9a8e-3c11-4d52-9a55-0d2ad7c0f6b1";

    expect(listListQuerySchema.parse({ sort: "title", familyId, trashed: "true" })).toMatchObject({
      sort: "title",
      familyId,
      trashed: true,
    });
  });

  it("refuses an empty filter, a long filter and a family id that is not a uuid", () => {
    expect(listListQuerySchema.safeParse({ q: "   " }).success).toBe(false);
    expect(listListQuerySchema.safeParse({ q: "a".repeat(101) }).success).toBe(false);
    expect(listListQuerySchema.safeParse({ familyId: "kowalski" }).success).toBe(false);
  });
});

describe("listCountsSchema", () => {
  it("accepts counts per collection and refuses a negative count", () => {
    const counts = { all: 3, general: 2, shopping: 1, personal: 2, families: [], trash: 0 };

    expect(listCountsSchema.safeParse(counts).success).toBe(true);
    expect(listCountsSchema.safeParse({ ...counts, trash: -1 }).success).toBe(false);
  });
});
