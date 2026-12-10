// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { nextTabIndex } from "./next-tab-index.js";

describe("nextTabIndex", () => {
  it("moves to the next tab on ArrowRight and to the previous one on ArrowLeft", () => {
    expect(nextTabIndex(3, 0, "ArrowRight")).toBe(1);
    expect(nextTabIndex(3, 1, "ArrowLeft")).toBe(0);
  });

  it("wraps around at both ends", () => {
    expect(nextTabIndex(3, 2, "ArrowRight")).toBe(0);
    expect(nextTabIndex(3, 0, "ArrowLeft")).toBe(2);
  });
});
