// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { ownerForScope } from "./owner-for-scope.js";

describe("ownerForScope", () => {
  const actor = { userId: "user-1", familyId: "family-1" };

  it("owns a personal list by the user", () => {
    expect(ownerForScope("personal", actor)).toEqual({
      ownerUserId: "user-1",
      ownerFamilyId: null,
    });
  });

  it("owns a family list by the active family", () => {
    expect(ownerForScope("family", actor)).toEqual({
      ownerUserId: null,
      ownerFamilyId: "family-1",
    });
  });

  it("has no owner for a family list without an active family", () => {
    expect(ownerForScope("family", { userId: "user-1", familyId: null })).toBeNull();
  });
});
