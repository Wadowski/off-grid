// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { escapeLikePattern } from "./escape-like-pattern.js";

describe("escapeLikePattern", () => {
  it("escapes the percent, underscore and backslash characters", () => {
    expect(escapeLikePattern("50%_a\\b")).toBe("50\\%\\_a\\\\b");
  });

  it("leaves other text as it is", () => {
    expect(escapeLikePattern("Dentist")).toBe("Dentist");
  });
});
