// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isMealOwner } from "./is-meal-owner.js";

describe("isMealOwner", () => {
  it("accepts the creator", () => {
    expect(isMealOwner("user-a", "user-a")).toBe(true);
  });

  it("refuses anyone else", () => {
    expect(isMealOwner("user-a", "user-b")).toBe(false);
  });
});
