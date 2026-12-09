// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { describe, expect, it } from "vitest";
import { isGrantable } from "./is-grantable.js";

describe("isGrantable", () => {
  it("allows view and edit to be granted", () => {
    expect(isGrantable("view")).toBe(true);
    expect(isGrantable("edit")).toBe(true);
  });

  it("never allows manage to be granted", () => {
    expect(isGrantable("manage")).toBe(false);
  });
});
