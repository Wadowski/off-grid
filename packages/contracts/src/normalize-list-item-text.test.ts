// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { normalizeListItemText } from "./normalize-list-item-text.js";

describe("normalizeListItemText", () => {
  it("lowercases, removes accents and collapses whitespace", () => {
    expect(normalizeListItemText("  Oát \t  MILK ")).toBe("oat milk");
  });

  it("folds compatibility characters", () => {
    expect(normalizeListItemText("ﬁsh")).toBe("fish");
  });
});
