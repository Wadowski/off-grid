// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toggleLinePrefix } from "./toggle-line-prefix.js";

describe("toggleLinePrefix", () => {
  it("adds the prefix to the line under the caret and moves the caret with it", () => {
    expect(
      toggleLinePrefix({ text: "Milk\nEggs", selectionStart: 2, selectionEnd: 2 }, "- "),
    ).toEqual({
      text: "- Milk\nEggs",
      selectionStart: 4,
      selectionEnd: 4,
    });
  });

  it("adds the prefix to every selected line", () => {
    const result = toggleLinePrefix(
      { text: "Milk\nEggs\nTea", selectionStart: 0, selectionEnd: 9 },
      "- ",
    );
    expect(result.text).toBe("- Milk\n- Eggs\nTea");
    expect(result.selectionEnd).toBe(13);
  });

  it("removes the prefix when every selected line already has it", () => {
    const result = toggleLinePrefix(
      { text: "- Milk\n- Eggs", selectionStart: 0, selectionEnd: 13 },
      "- ",
    );
    expect(result).toEqual({ text: "Milk\nEggs", selectionStart: 0, selectionEnd: 9 });
  });

  it("adds the prefix when only some selected lines have it", () => {
    const result = toggleLinePrefix(
      { text: "- Milk\nEggs", selectionStart: 0, selectionEnd: 11 },
      "- ",
    );
    expect(result.text).toBe("- - Milk\n- Eggs");
  });

  it("works on the last line when the text has no trailing newline", () => {
    expect(
      toggleLinePrefix({ text: "Milk\nEggs", selectionStart: 6, selectionEnd: 6 }, "# "),
    ).toEqual({
      text: "Milk\n# Eggs",
      selectionStart: 8,
      selectionEnd: 8,
    });
  });
});
