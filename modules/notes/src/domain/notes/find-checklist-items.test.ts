// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findChecklistItems } from "./find-checklist-items.js";

describe("findChecklistItems", () => {
  it("finds open and checked items with a dash, star or plus bullet", () => {
    expect(findChecklistItems("- [ ] a\n* [x] b\n+ [X] c")).toEqual([
      { lineIndex: 0, checked: false },
      { lineIndex: 1, checked: true },
      { lineIndex: 2, checked: true },
    ]);
  });

  it("finds an indented item", () => {
    expect(findChecklistItems("  - [ ] nested")).toEqual([{ lineIndex: 0, checked: false }]);
  });

  it("ignores a marker without a space inside the brackets", () => {
    expect(findChecklistItems("-[ ] a\n- [y] b\n[ ] c")).toEqual([]);
  });

  it("ignores a marker without a bullet", () => {
    expect(findChecklistItems("[ ] a")).toEqual([]);
  });

  it("ignores items inside a fenced code block", () => {
    expect(findChecklistItems("```\n- [ ] a\n```\n- [ ] b")).toEqual([
      { lineIndex: 3, checked: false },
    ]);
  });

  it("ignores items inside a fenced code block with a language", () => {
    expect(findChecklistItems("```md\n- [x] a\n```")).toEqual([]);
  });

  it("ignores an item whose bullet is inside inline code", () => {
    expect(findChecklistItems("`- [ ]` a")).toEqual([]);
  });

  it("ignores an item that starts with inline code before the marker", () => {
    expect(findChecklistItems("`a` - [ ] b")).toEqual([]);
  });

  it("counts a line with a checkbox before a CRLF line ending", () => {
    expect(findChecklistItems("- [ ] a\r\n- [x] b\r\n")).toEqual([
      { lineIndex: 0, checked: false },
      { lineIndex: 1, checked: true },
    ]);
  });

  it("returns no items for empty content", () => {
    expect(findChecklistItems("")).toEqual([]);
  });
});
