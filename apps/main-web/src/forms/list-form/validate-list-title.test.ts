// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { validateListTitle } from "./validate-list-title.js";

describe("validateListTitle", () => {
  it("asks for a title when only spaces are typed", () => {
    expect(validateListTitle("   ")).toBe("required");
  });

  it("refuses a title longer than 200 characters", () => {
    expect(validateListTitle("a".repeat(201))).toBe("tooLong");
  });

  it("accepts a title of 200 characters", () => {
    expect(validateListTitle("a".repeat(200))).toBeUndefined();
  });
});
