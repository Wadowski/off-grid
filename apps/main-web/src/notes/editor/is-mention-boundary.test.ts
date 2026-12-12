// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isMentionBoundary } from "./is-mention-boundary.js";

describe("isMentionBoundary", () => {
  it("accepts an at sign at the start of the text", () => {
    expect(isMentionBoundary("@Ben", 0)).toBe(true);
  });

  it("accepts an at sign after whitespace or punctuation", () => {
    expect(isMentionBoundary("Pasta @Ben", 6)).toBe(true);
    expect(isMentionBoundary("(@Ben", 1)).toBe(true);
  });

  it("rejects an at sign after a letter, digit or underscore", () => {
    expect(isMentionBoundary("mail@Ben", 4)).toBe(false);
    expect(isMentionBoundary("a1@Ben", 2)).toBe(false);
    expect(isMentionBoundary("x_@Ben", 2)).toBe(false);
  });
});
