// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { listItemSuggestionListQuerySchema } from "./list-item-suggestion-list-query-schema.js";

describe("listItemSuggestionListQuerySchema", () => {
  it("defaults the limit to 10 and trims q", () => {
    expect(listItemSuggestionListQuerySchema.parse({ q: "  mi " })).toEqual({ q: "mi", limit: 10 });
  });

  it("coerces the limit from a query string and accepts 1 to 50", () => {
    expect(listItemSuggestionListQuerySchema.parse({ q: "m", limit: "50" }).limit).toBe(50);
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "m", limit: "51" }).success).toBe(
      false,
    );
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "m", limit: "0" }).success).toBe(false);
  });

  it("requires q of 1 to 100 characters", () => {
    expect(listItemSuggestionListQuerySchema.safeParse({}).success).toBe(false);
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "   " }).success).toBe(false);
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "a".repeat(101) }).success).toBe(false);
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "a".repeat(100) }).success).toBe(true);
  });

  it("refuses a q that normalizes to nothing", () => {
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "\u0301" }).success).toBe(false);
  });

  it("rejects unknown keys", () => {
    expect(listItemSuggestionListQuerySchema.safeParse({ q: "m", extra: "1" }).success).toBe(false);
  });
});
