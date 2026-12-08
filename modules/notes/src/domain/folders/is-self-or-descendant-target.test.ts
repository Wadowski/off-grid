// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isSelfOrDescendantTarget } from "./is-self-or-descendant-target.js";

describe("isSelfOrDescendantTarget", () => {
  it("refuses a target that is the folder itself", () => {
    expect(isSelfOrDescendantTarget("folder", ["folder", "root"])).toBe(true);
  });

  it("refuses a target that has the folder among its ancestors", () => {
    expect(isSelfOrDescendantTarget("folder", ["child", "folder"])).toBe(true);
  });

  it("accepts a target outside the folder's subtree", () => {
    expect(isSelfOrDescendantTarget("folder", ["other", "root"])).toBe(false);
  });
});
