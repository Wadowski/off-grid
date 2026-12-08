// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isSameOwner } from "./is-same-owner.js";

describe("isSameOwner", () => {
  it("matches the same user owner", () => {
    expect(
      isSameOwner(
        { ownerUserId: "u1", ownerFamilyId: null },
        { ownerUserId: "u1", ownerFamilyId: null },
      ),
    ).toBe(true);
  });

  it("does not match a user owner against a family owner", () => {
    expect(
      isSameOwner(
        { ownerUserId: null, ownerFamilyId: "f1" },
        { ownerUserId: "u1", ownerFamilyId: null },
      ),
    ).toBe(false);
  });

  it("does not match two different families", () => {
    expect(
      isSameOwner(
        { ownerUserId: null, ownerFamilyId: "f1" },
        { ownerUserId: null, ownerFamilyId: "f2" },
      ),
    ).toBe(false);
  });
});
