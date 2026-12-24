// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toMarkAsActions } from "./to-mark-as-actions.js";
import type { ListItem } from "./types.js";

const item = { listType: "shopping", status: "to_buy" } as ListItem;

describe("toMarkAsActions", () => {
  it("offers only the statuses the item does not have and reports the chosen one", () => {
    const onSelect = vi.fn();

    const actions = toMarkAsActions(item, onSelect, "option");

    expect(actions.map((action) => action.testId)).toEqual(["option-bought"]);
    actions[0]?.onSelect();
    expect(onSelect).toHaveBeenCalledWith("bought");
  });
});
