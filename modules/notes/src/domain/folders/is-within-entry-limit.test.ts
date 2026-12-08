// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isWithinEntryLimit } from "./is-within-entry-limit.js";

describe("isWithinEntryLimit", () => {
  it("accepts a copy at the entry limit and refuses one past it", () => {
    expect(isWithinEntryLimit(500)).toBe(true);
    expect(isWithinEntryLimit(501)).toBe(false);
  });
});
