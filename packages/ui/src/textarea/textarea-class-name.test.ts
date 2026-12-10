// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { textareaClassName } from "./textarea-class-name.js";

describe("textareaClassName", () => {
  it("returns the base input classes for the default variant", () => {
    expect(textareaClassName("default", false)).toBe("og-input og-textarea");
  });

  it("adds the bare class for the bare variant", () => {
    expect(textareaClassName("bare", false)).toBe("og-input og-textarea og-textarea-bare");
  });

  it("adds the mono class when mono is set", () => {
    expect(textareaClassName("default", true)).toBe("og-input og-textarea og-textarea-mono");
  });

  it("combines bare and mono", () => {
    expect(textareaClassName("bare", true)).toBe(
      "og-input og-textarea og-textarea-bare og-textarea-mono",
    );
  });
});
