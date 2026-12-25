// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toPlanScopeFilter } from "./to-plan-scope-filter.js";

describe("toPlanScopeFilter", () => {
  it("names the filter choice that shows a plan", () => {
    expect(toPlanScopeFilter("personal")).toBe("mine");
    expect(toPlanScopeFilter("family")).toBe("family");
  });
});
