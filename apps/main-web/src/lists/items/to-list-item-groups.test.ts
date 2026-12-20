// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { buildListItem, OTHER_ITEM_ID } from "./test/list-item-fixtures.js";
import { toListItemGroups } from "./to-list-item-groups.js";

describe("toListItemGroups", () => {
  it("keeps the open items and the checked items in their order, apart from each other", () => {
    const open = buildListItem({ id: OTHER_ITEM_ID, text: "Bread" });
    const done = buildListItem({ checked: true, status: "bought", text: "Milk" });

    const groups = toListItemGroups([open, done]);

    expect(groups.open).toEqual([open]);
    expect(groups.done).toEqual([done]);
  });
});
