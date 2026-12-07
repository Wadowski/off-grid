// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_EXCERPT_MAX_LENGTH } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { makeExcerpt } from "./make-excerpt.js";

describe("makeExcerpt", () => {
  it("collapses whitespace and trims the ends", () => {
    expect(makeExcerpt("  Wooden\n\n spoon \t and   scarf ")).toBe("Wooden spoon and scarf");
  });

  it("keeps at most the excerpt length", () => {
    expect(makeExcerpt("x".repeat(NOTE_EXCERPT_MAX_LENGTH + 50))).toHaveLength(
      NOTE_EXCERPT_MAX_LENGTH,
    );
  });

  it("returns an empty string for empty content", () => {
    expect(makeExcerpt("")).toBe("");
  });
});
