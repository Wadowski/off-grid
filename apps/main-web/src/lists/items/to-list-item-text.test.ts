// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toListItemText } from "./to-list-item-text.js";

describe("toListItemText", () => {
  it("trims the text and refuses an empty text", () => {
    expect(toListItemText("  Milk  ")).toBe("Milk");
    expect(toListItemText("   ")).toBeNull();
  });

  it("refuses a text longer than 500 characters and accepts exactly 500", () => {
    expect(toListItemText("a".repeat(500))).toBe("a".repeat(500));
    expect(toListItemText("a".repeat(501))).toBeNull();
  });
});
