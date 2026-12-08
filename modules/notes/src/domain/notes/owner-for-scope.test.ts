// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { ownerForScope } from "./owner-for-scope.js";

describe("ownerForScope", () => {
  const withFamily = { userId: "u1", familyId: "f1" };
  const withoutFamily = { userId: "u1", familyId: null };

  it("makes a personal note owned by the caller", () => {
    expect(ownerForScope("personal", withoutFamily)).toEqual({
      ownerUserId: "u1",
      ownerFamilyId: null,
    });
  });

  it("makes a family note owned by the active family", () => {
    expect(ownerForScope("family", withFamily)).toEqual({ ownerUserId: null, ownerFamilyId: "f1" });
  });

  it("refuses a family note when no family is active", () => {
    expect(ownerForScope("family", withoutFamily)).toBeNull();
  });
});
