// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toListsSelection } from "./to-lists-selection.js";

describe("toListsSelection", () => {
  it("defaults to all lists without a list", () => {
    expect(toListsSelection({})).toEqual({ view: "all", listId: null });
  });

  it("reads the view and the list from the address", () => {
    expect(toListsSelection({ view: "shopping", listId: "list-1" })).toEqual({
      view: "shopping",
      listId: "list-1",
    });
  });
});
