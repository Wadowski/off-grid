// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toKeyboardInset } from "./to-keyboard-inset.js";

describe("toKeyboardInset", () => {
  it("returns 0 when the visible viewport fills the layout viewport", () => {
    expect(toKeyboardInset(800, { height: 800, offsetTop: 0 })).toBe(0);
  });

  it("returns the height covered by the on-screen keyboard", () => {
    expect(toKeyboardInset(800, { height: 500, offsetTop: 0 })).toBe(300);
  });

  it("counts the offset of the visible viewport", () => {
    expect(toKeyboardInset(800, { height: 480, offsetTop: 20 })).toBe(300);
  });

  it("clamps a negative inset to 0", () => {
    expect(toKeyboardInset(800, { height: 900, offsetTop: 0 })).toBe(0);
  });

  it("returns 0 when the viewport is not available", () => {
    expect(toKeyboardInset(800, undefined)).toBe(0);
  });
});
