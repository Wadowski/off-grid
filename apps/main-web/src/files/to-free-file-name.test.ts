// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toFreeFileName } from "./to-free-file-name.js";

describe("toFreeFileName", () => {
  it("keeps the name on the first attempt", () => {
    expect(toFreeFileName("pizza.jpg", 1)).toBe("pizza.jpg");
  });

  it("puts the number before the extension", () => {
    expect(toFreeFileName("pizza.jpg", 2)).toBe("pizza (2).jpg");
  });

  it("appends the number to a name without an extension", () => {
    expect(toFreeFileName(".photo", 3)).toBe(".photo (3)");
  });
});
