// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { readElementSelection } from "./read-element-selection.js";

describe("readElementSelection", () => {
  it("returns the textarea selection", () => {
    expect(
      readElementSelection({ selectionStart: 0, selectionEnd: 4 } as HTMLTextAreaElement),
    ).toEqual({ start: 0, end: 4 });
  });

  it("returns null without a textarea", () => {
    expect(readElementSelection(null)).toBeNull();
  });
});
