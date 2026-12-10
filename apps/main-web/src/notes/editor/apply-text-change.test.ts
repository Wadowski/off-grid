// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applyTextChange } from "./apply-text-change.js";

describe("applyTextChange", () => {
  it("applies the change to the content and returns the new selection", () => {
    const result = applyTextChange("Wooden spoon", { start: 0, end: 6 }, (edit) => ({
      text: `**${edit.text.slice(0, 6)}**${edit.text.slice(6)}`,
      selectionStart: 2,
      selectionEnd: 8,
    }));
    expect(result).toEqual({ content: "**Wooden** spoon", selection: { start: 2, end: 8 } });
  });
});
