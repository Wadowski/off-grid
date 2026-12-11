// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toTargetQuery } from "./to-target-query.js";

describe("toTargetQuery", () => {
  it("returns undefined for blank text", () => {
    expect(toTargetQuery("   ")).toBeUndefined();
  });

  it("trims the text", () => {
    expect(toTargetQuery("  Ben  ")).toBe("Ben");
  });
});
