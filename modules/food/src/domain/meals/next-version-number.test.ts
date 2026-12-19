// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { nextVersionNumber } from "./next-version-number.js";

describe("nextVersionNumber", () => {
  it("is one more than the current version", () => {
    expect(nextVersionNumber(1)).toBe(2);
    expect(nextVersionNumber(41)).toBe(42);
  });
});
