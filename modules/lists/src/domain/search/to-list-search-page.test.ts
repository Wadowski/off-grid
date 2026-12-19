// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ListSearchHit } from "../../types.js";
import { toListSearchPage } from "./to-list-search-page.js";

const hit = (listId: string): ListSearchHit => ({
  kind: "list",
  listId,
  title: listId,
  listType: "general",
});

describe("toListSearchPage", () => {
  it("returns every hit and no more when the hits fit the limit", () => {
    expect(toListSearchPage([hit("a"), hit("b")], 2)).toEqual({
      items: [hit("a"), hit("b")],
      hasMore: false,
    });
  });

  it("keeps the first limit hits and reports more when there are extra hits", () => {
    expect(toListSearchPage([hit("a"), hit("b"), hit("c")], 2)).toEqual({
      items: [hit("a"), hit("b")],
      hasMore: true,
    });
  });
});
