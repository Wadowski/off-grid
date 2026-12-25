// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isOwnedByCaller } from "./is-owned-by-caller.js";

const families = [{ id: "f1", name: "Home" }] as never;

describe("isOwnedByCaller", () => {
  it("recognises the owner of a personal list", () => {
    expect(isOwnedByCaller({ ownerUserId: "u1", ownerFamilyId: null }, "u1", [])).toBe(true);
    expect(isOwnedByCaller({ ownerUserId: "u2", ownerFamilyId: null }, "u1", [])).toBe(false);
  });

  it("recognises a member of the family that owns the list", () => {
    expect(isOwnedByCaller({ ownerUserId: null, ownerFamilyId: "f1" }, "u1", families)).toBe(true);
    expect(isOwnedByCaller({ ownerUserId: null, ownerFamilyId: "f2" }, "u1", families)).toBe(false);
  });
});
