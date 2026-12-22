// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applyListItemChange } from "./apply-list-item-change.js";
import { buildListItem, ITEM_ID, OTHER_ITEM_ID } from "./test/list-item-fixtures.js";

describe("applyListItemChange", () => {
  it("changes only the item with the given id", () => {
    const milk = buildListItem();
    const bread = buildListItem({ id: OTHER_ITEM_ID, text: "Bread" });

    const changed = applyListItemChange([milk, bread], ITEM_ID, {
      checked: true,
      status: "bought",
    });

    expect(changed[0]).toMatchObject({ id: ITEM_ID, checked: true, status: "bought" });
    expect(changed[1]).toBe(bread);
  });
});
