// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { listSearchQuerySchema } from "./list-search-query-schema.js";

describe("listSearchQuerySchema", () => {
  it("trims the query and defaults the limit to 25", () => {
    expect(listSearchQuerySchema.parse({ q: "  oat milk  " })).toEqual({
      q: "oat milk",
      limit: 25,
    });
  });

  it("refuses an empty or whitespace-only query", () => {
    expect(listSearchQuerySchema.safeParse({ q: "" }).success).toBe(false);
    expect(listSearchQuerySchema.safeParse({ q: "   " }).success).toBe(false);
  });

  it("refuses a query longer than 200 characters", () => {
    expect(listSearchQuerySchema.safeParse({ q: "a".repeat(201) }).success).toBe(false);
  });

  it("keeps the limit between 1 and 50", () => {
    expect(listSearchQuerySchema.safeParse({ q: "a", limit: "50" }).success).toBe(true);
    expect(listSearchQuerySchema.safeParse({ q: "a", limit: 0 }).success).toBe(false);
    expect(listSearchQuerySchema.safeParse({ q: "a", limit: 51 }).success).toBe(false);
  });

  it("refuses unknown keys", () => {
    expect(listSearchQuerySchema.safeParse({ q: "a", cursor: "x" }).success).toBe(false);
  });
});
