// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toMilliseconds } from "./to-milliseconds.js";

describe("toMilliseconds", () => {
  it("parses a whole millisecond token into a number", () => {
    expect(toMilliseconds("150ms")).toBe(150);
  });

  it("parses a fractional millisecond token", () => {
    expect(toMilliseconds("0.5ms")).toBe(0.5);
  });

  it.each(["1s", "150", "fast", "ms", "150 ms"])(
    "rejects %s, which is not a millisecond duration",
    (duration) => {
      expect(() => toMilliseconds(duration)).toThrow("Expected a duration in milliseconds");
    },
  );
});
