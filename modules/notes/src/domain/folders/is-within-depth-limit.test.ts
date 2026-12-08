// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isWithinDepthLimit } from "./is-within-depth-limit.js";

describe("isWithinDepthLimit", () => {
  it("accepts depths up to the folder depth limit", () => {
    expect(isWithinDepthLimit(5)).toBe(true);
  });

  it("refuses a depth one past the folder depth limit", () => {
    expect(isWithinDepthLimit(6)).toBe(false);
  });
});
