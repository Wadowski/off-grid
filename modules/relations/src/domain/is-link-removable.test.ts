// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isLinkRemovable } from "./is-link-removable.js";

describe("isLinkRemovable", () => {
  it("allows a member acting in the family that owns the link", () => {
    expect(isLinkRemovable({ familyId: "f1", userId: null }, { userId: "u2", familyId: "f1" })).toBe(
      true,
    );
  });

  it("refuses a caller acting in another family", () => {
    expect(isLinkRemovable({ familyId: "f1", userId: null }, { userId: "u1", familyId: "f2" })).toBe(
      false,
    );
  });

  it("refuses a caller acting without a family on a family link", () => {
    expect(isLinkRemovable({ familyId: "f1", userId: null }, { userId: "u1", familyId: null })).toBe(
      false,
    );
  });

  it("allows the user who owns a personal link", () => {
    expect(isLinkRemovable({ familyId: null, userId: "u1" }, { userId: "u1", familyId: null })).toBe(
      true,
    );
  });

  it("refuses another user on a personal link", () => {
    expect(isLinkRemovable({ familyId: null, userId: "u1" }, { userId: "u2", familyId: null })).toBe(
      false,
    );
  });
});
