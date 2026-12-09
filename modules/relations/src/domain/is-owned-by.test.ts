// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isOwnedBy } from "./is-owned-by.js";

describe("isOwnedBy", () => {
  it("is owned by a member of the owning family", () => {
    expect(isOwnedBy({ familyId: "f", userId: null }, { userId: "x", familyId: "f" })).toBe(true);
  });

  it("is not owned by someone outside the owning family", () => {
    expect(isOwnedBy({ familyId: "f", userId: null }, { userId: "u", familyId: null })).toBe(false);
  });

  it("is owned by the user who owns it personally", () => {
    expect(isOwnedBy({ familyId: null, userId: "u" }, { userId: "u", familyId: null })).toBe(true);
    expect(isOwnedBy({ familyId: null, userId: "u" }, { userId: "v", familyId: null })).toBe(false);
  });
});
