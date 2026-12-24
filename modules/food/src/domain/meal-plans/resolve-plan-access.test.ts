// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { resolvePlanAccess } from "./resolve-plan-access.js";

describe("resolvePlanAccess", () => {
  it.each([
    [false, null, "none"],
    [false, "edit", "none"],
    [true, null, "edit"],
    [true, "edit", "edit"],
    [true, "view", "view"],
  ] as const)("member %s with access row %s can %s", (isMember, accessType, expected) => {
    expect(resolvePlanAccess({ isMember, isAdmin: false, accessType })).toBe(expected);
  });
});
