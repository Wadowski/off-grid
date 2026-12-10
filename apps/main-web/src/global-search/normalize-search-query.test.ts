// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { SEARCH_QUERY_MAX_LENGTH } from "./constants.js";
import { normalizeSearchQuery } from "./normalize-search-query.js";

describe("normalizeSearchQuery", () => {
  it("trims the query and cuts it to the server limit", () => {
    expect(normalizeSearchQuery("  dentist  ")).toBe("dentist");
    expect(normalizeSearchQuery("a".repeat(SEARCH_QUERY_MAX_LENGTH + 10))).toHaveLength(
      SEARCH_QUERY_MAX_LENGTH,
    );
  });

  it("returns an empty query for whitespace", () => {
    expect(normalizeSearchQuery("   ")).toBe("");
  });
});
