// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSharerInitials } from "./to-sharer-initials.js";

describe("toSharerInitials", () => {
  it("takes the first letter of the first two words", () => {
    expect(toSharerInitials("Anna Kowalska")).toBe("AK");
  });

  it("uses one letter for a single word and ignores extra spaces", () => {
    expect(toSharerInitials("  ben  ")).toBe("B");
  });

  it("keeps at most two letters for a long name", () => {
    expect(toSharerInitials("Jan Maria Nowak")).toBe("JM");
  });
});
