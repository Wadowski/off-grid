// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toCreatedListView } from "./to-created-list-view.js";
import type { CreatedList } from "./types.js";

const list = { id: "l1", listType: "shopping", ownerFamilyId: "f1" } as CreatedList;

describe("toCreatedListView", () => {
  it.each(["shopping", "family-f1", "all"])("stays in the %s view the list belongs to", (view) => {
    expect(toCreatedListView(view, list)).toBe(view);
  });

  it.each(["general", "personal", "family-f2", "trash"])(
    "moves to All lists from the %s view",
    (view) => {
      expect(toCreatedListView(view, list)).toBe("all");
    },
  );
});
