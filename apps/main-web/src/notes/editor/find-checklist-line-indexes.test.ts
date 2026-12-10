// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findChecklistLineIndexes } from "./find-checklist-line-indexes.js";

const checklistIndexFixtures: readonly { name: string; content: string; expected: number[] }[] = [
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
  { name: "capital and lower case X", content: "- [X] a\n- [x] b\n- [ ] c", expected: [0, 1, 2] },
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

describe("findChecklistLineIndexes", () => {
  it("returns the zero-based line of every checklist item outside code", () => {
    const content = "# Title\n- [ ] One\n```\n- [x] Hidden\n```\n  - [X] Two";

    expect(findChecklistLineIndexes(content)).toEqual([1, 5]);
  });

  it("returns no lines for content without checklist items", () => {
    expect(findChecklistLineIndexes("Wooden spoon")).toEqual([]);
  });

  it.each(checklistIndexFixtures)("matches the shared fixture: $name", ({ content, expected }) => {
    expect(findChecklistLineIndexes(content)).toEqual(expected);
  });
});
