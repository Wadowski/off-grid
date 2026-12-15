// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { sameGuestUserIds } from "./same-guest-user-ids.js";

describe("sameGuestUserIds", () => {
  it("treats the same users in another order as the same", () => {
    expect(sameGuestUserIds(["b", "a"], ["a", "b"])).toBe(true);
  });

  it("finds a user added or removed", () => {
    expect(sameGuestUserIds(["a", "b"], ["a"])).toBe(false);
    expect(sameGuestUserIds(["a"], ["b"])).toBe(false);
  });
});
