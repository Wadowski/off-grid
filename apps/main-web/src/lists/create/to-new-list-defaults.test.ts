// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toNewListDefaults } from "./to-new-list-defaults.js";

describe("toNewListDefaults", () => {
  it("starts a general personal list in the All view", () => {
    expect(toNewListDefaults("all")).toEqual({ listType: "general", familyId: null });
  });

  it("starts a shopping list in the Shopping view", () => {
    expect(toNewListDefaults("shopping")).toEqual({ listType: "shopping", familyId: null });
  });

  it("starts a list for the family of a family view", () => {
    expect(toNewListDefaults("family-f1")).toEqual({ listType: "general", familyId: "f1" });
  });
});
