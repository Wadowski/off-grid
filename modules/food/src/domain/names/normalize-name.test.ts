// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { normalizeName } from "./normalize-name.js";

describe("normalizeName", () => {
  it("lowercases, trims and collapses spaces", () => {
    expect(normalizeName("  Rolled   OATS ")).toBe("rolled oats");
  });

  it("lowercases Polish letters", () => {
    expect(normalizeName("Żurek")).toBe("żurek");
  });
});
