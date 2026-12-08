// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toggleChecklistItem } from "./toggle-checklist-item.js";

describe("toggleChecklistItem", () => {
  it("ticks an open item", () => {
    expect(toggleChecklistItem("- [ ] a\n- [ ] b", 1, true)).toBe("- [ ] a\n- [x] b");
  });

  it("unticks a checked item written with a capital X", () => {
    expect(toggleChecklistItem("- [X] a\n- [x] b", 0, false)).toBe("- [ ] a\n- [x] b");
  });

  it("changes only the marker character of the item line", () => {
    expect(toggleChecklistItem("* [ ] keep  *this*  text", 0, true)).toBe(
      "* [x] keep  *this*  text",
    );
  });

  it("keeps CRLF line endings", () => {
    expect(toggleChecklistItem("- [ ] a\r\n- [ ] b\r\n", 0, true)).toBe("- [x] a\r\n- [ ] b\r\n");
  });

  it("counts only items outside code when it looks up the index", () => {
    expect(toggleChecklistItem("```\n- [ ] code\n```\n- [ ] real", 0, true)).toBe(
      "```\n- [ ] code\n```\n- [x] real",
    );
  });

  it("returns null when the index is out of range", () => {
    expect(toggleChecklistItem("- [ ] a", 1, true)).toBeNull();
  });

  it("returns the same content when the item already has the requested state", () => {
    expect(toggleChecklistItem("- [x] a", 0, true)).toBe("- [x] a");
  });
});
