// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { NOTE_SEARCH_WORD_LIMIT } from "../../constants.js";
import { toSearchQuery } from "./to-search-query.js";

describe("toSearchQuery", () => {
  it("makes every word a prefix term joined with and", () => {
    expect(toSearchQuery("Gift ideas")).toBe("gift:* & ideas:*");
  });

  it("keeps letters with diacritics as written", () => {
    expect(toSearchQuery("Zażółć GĘŚLĄ")).toBe("zażółć:* & gęślą:*");
  });

  it("drops every operator character so none reaches the query", () => {
    expect(toSearchQuery(":*&|!()'\\ spoon")).toBe("spoon:*");
  });

  it("has no query when the text holds no letter or digit", () => {
    expect(toSearchQuery(":*&|!()")).toBeNull();
  });

  it("uses at most the word limit", () => {
    const words = Array.from({ length: NOTE_SEARCH_WORD_LIMIT + 5 }, (_, index) => `w${index}`);
    expect(toSearchQuery(words.join(" "))?.split(" & ")).toHaveLength(NOTE_SEARCH_WORD_LIMIT);
  });
});
