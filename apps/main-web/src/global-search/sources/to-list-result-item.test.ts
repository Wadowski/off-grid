// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listIdSchema, listItemIdSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { toListResultItem } from "./to-list-result-item.js";

const LIST_ID = listIdSchema.parse("3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f");
const ITEM_ID = listItemIdSchema.parse("9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a");

describe("toListResultItem", () => {
  it("shows a list by its title and type, and opens the list", () => {
    expect(
      toListResultItem({
        kind: "list",
        listId: LIST_ID,
        title: "Garden plan",
        listType: "general",
      }),
    ).toEqual({
      sourceId: "lists",
      key: `lists:list:${LIST_ID}`,
      title: "Garden plan",
      subtitle: { kind: "listType", listType: "general" },
      iconKind: "list",
      target: { kind: "list", listId: LIST_ID },
    });
  });

  it("shows an item by its text and the list it is in", () => {
    expect(
      toListResultItem({
        kind: "item",
        itemId: ITEM_ID,
        listId: LIST_ID,
        text: "Oat milk",
        status: "to_buy",
        checked: false,
        listTitle: "Groceries",
        listType: "shopping",
      }),
    ).toEqual({
      sourceId: "lists",
      key: `lists:item:${ITEM_ID}`,
      title: "Oat milk",
      subtitle: { kind: "inList", listTitle: "Groceries", listType: "shopping" },
      iconKind: "list",
      target: { kind: "list", listId: LIST_ID },
    });
  });
});
