// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { buildListItem, ITEM_ID, OTHER_ITEM_ID } from "./test/list-item-fixtures.js";
import { mergeListItemPage } from "./merge-list-item-page.js";

const none: ReadonlySet<string> = new Set();

describe("mergeListItemPage", () => {
  it("takes the server rows and reports a newer version as a change by others", () => {
    const current = [buildListItem({ version: 1 })];
    const incoming = [buildListItem({ version: 2, text: "Oat milk" })];

    const merged = mergeListItemPage(current, incoming, none);

    expect(merged.items).toEqual(incoming);
    expect(merged.changedByOthers).toBe(true);
  });

  it("keeps the local row of an item with a request in flight", () => {
    const local = buildListItem({ version: 1, checked: true, status: "bought" });
    const incoming = [buildListItem({ version: 1, checked: false, status: "to_buy" })];

    const merged = mergeListItemPage([local], incoming, new Set([ITEM_ID]));

    expect(merged.items).toEqual([local]);
    expect(merged.changedByOthers).toBe(false);
  });

  it("drops an item that the server no longer returns, unless it is in flight", () => {
    const milk = buildListItem();
    const bread = buildListItem({ id: OTHER_ITEM_ID, text: "Bread" });

    expect(mergeListItemPage([milk, bread], [milk], none)).toEqual({
      items: [milk],
      changedByOthers: true,
    });
    expect(mergeListItemPage([milk, bread], [milk], new Set([OTHER_ITEM_ID])).items).toEqual([
      milk,
    ]);
  });

  it("does not bring back an item that is being trashed", () => {
    const milk = buildListItem();

    expect(mergeListItemPage([], [milk], new Set([ITEM_ID])).items).toEqual([]);
  });

  it("reports nothing when the rows are the same", () => {
    const milk = buildListItem();

    expect(mergeListItemPage([milk], [milk], none)).toEqual({
      items: [milk],
      changedByOthers: false,
    });
  });
});
