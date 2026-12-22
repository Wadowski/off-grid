// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { buildListItem, ITEM_ID, OTHER_ITEM_ID } from "./test/list-item-fixtures.js";
import { removeListItem } from "./remove-list-item.js";

describe("removeListItem", () => {
  it("drops the item with the given id and keeps the others", () => {
    const bread = buildListItem({ id: OTHER_ITEM_ID, text: "Bread" });

    expect(removeListItem([buildListItem(), bread], ITEM_ID)).toEqual([bread]);
  });
});
