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

  describe("shared checklist index fixtures", () => {
    const checklistIndexFixtures: readonly { name: string; content: string; expected: number[] }[] =
      [
        { name: "inline code hides an item", content: "`- [ ] x`\n- [ ] y", expected: [1] },
        {
          name: "inline code with a double backtick run",
          content: "``- [ ] x``\n- [ ] y",
          expected: [1],
        },
        { name: "unclosed backtick does not hide an item", content: "- [ ] a `b", expected: [0] },
        { name: "code span before the marker", content: "`a` - [ ] b", expected: [] },
        { name: "code span in the item text", content: "- [ ] `x`", expected: [0] },
        { name: "backtick fence", content: "```\n- [ ] a\n```\n- [ ] b", expected: [3] },
        {
          name: "backtick fence with a language",
          content: "```md\n- [x] a\n```\n- [ ] b",
          expected: [3],
        },
        { name: "tilde fence", content: "~~~\n- [ ] a\n~~~\n- [ ] b", expected: [3] },
        {
          name: "tilde fence with a language",
          content: "~~~md\n- [x] a\n~~~\n- [ ] b",
          expected: [3],
        },
        {
          name: "backtick fence is not closed by a tilde line",
          content: "```\n- [ ] a\n~~~\n- [ ] b\n```\n- [ ] c",
          expected: [5],
        },
        {
          name: "closing fence shorter than the opening fence does not close",
          content: "````\n- [ ] a\n```\n- [ ] b\n````\n- [ ] c",
          expected: [5],
        },
        {
          name: "nested items with mixed bullets",
          content: "- [ ] a\n  - [ ] b\n    - [x] c\n- plain\n  * [X] d",
          expected: [0, 1, 2, 4],
        },
        {
          name: "capital and lower case X",
          content: "- [X] a\n- [x] b\n- [ ] c",
          expected: [0, 1, 2],
        },
        {
          name: "blockquote item is not a checklist item",
          content: "> - [ ] quoted\n- [ ] real",
          expected: [1],
        },
        {
          name: "items around a fenced block",
          content: "# Title\n- [ ] One\n```\n- [x] Hidden\n```\n  - [X] Two",
          expected: [1, 5],
        },
        { name: "empty content", content: "", expected: [] },
      ];

    it.each(checklistIndexFixtures)(
      "matches the shared fixture: $name",
      ({ content, expected }) => {
        expect(findChecklistItems(content).map((item) => item.lineIndex)).toEqual(expected);
      },
    );
  });
});
