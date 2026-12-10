// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applyFormat } from "./apply-format.js";

const caretAt = (text: string, position: number) => ({
  text,
  selectionStart: position,
  selectionEnd: position,
});

const selecting = (text: string, start: number, end: number) => ({
  text,
  selectionStart: start,
  selectionEnd: end,
});

describe("applyFormat", () => {
  it("wraps a partial selection in bold markers and keeps the inner text selected", () => {
    expect(applyFormat(selecting("Wooden spoon", 0, 6), "bold")).toEqual({
      text: "**Wooden** spoon",
      selectionStart: 2,
      selectionEnd: 8,
    });
  });

  it("places the caret between empty bold markers when nothing is selected", () => {
    expect(applyFormat(caretAt("Gift", 4), "bold")).toEqual({
      text: "Gift****",
      selectionStart: 6,
      selectionEnd: 6,
    });
  });

  it("removes bold markers again when the selection is already wrapped", () => {
    expect(applyFormat(selecting("**Wooden** spoon", 2, 8), "bold")).toEqual({
      text: "Wooden spoon",
      selectionStart: 0,
      selectionEnd: 6,
    });
  });

  it("wraps the selection in single asterisks for italic", () => {
    expect(applyFormat(selecting("a spoon", 2, 7), "italic")).toEqual({
      text: "a *spoon*",
      selectionStart: 3,
      selectionEnd: 8,
    });
  });

  it("adds a heading prefix to the line under the caret and removes it on the second press", () => {
    const once = applyFormat(caretAt("Shopping\nMilk", 3), "heading");
    expect(once.text).toBe("# Shopping\nMilk");
    expect(applyFormat(once, "heading").text).toBe("Shopping\nMilk");
  });

  it("turns every selected line into a task list item", () => {
    const result = applyFormat(selecting("Milk\nEggs", 0, 9), "taskList");
    expect(result.text).toBe("- [ ] Milk\n- [ ] Eggs");
    expect(result.selectionEnd).toBe(result.text.length);
  });

  it("removes the task list prefix when every selected line already has it", () => {
    expect(applyFormat(caretAt("- [ ] Milk", 4), "taskList").text).toBe("Milk");
  });

  it("wraps the selection in a fenced code block with the inner text selected", () => {
    expect(applyFormat(selecting("whisk", 0, 5), "codeBlock")).toEqual({
      text: "```\nwhisk\n```",
      selectionStart: 4,
      selectionEnd: 9,
    });
  });

  it("opens an empty fenced code block with the caret inside it", () => {
    expect(applyFormat(caretAt("", 0), "codeBlock")).toEqual({
      text: "```\n\n```",
      selectionStart: 4,
      selectionEnd: 4,
    });
  });

  it("inserts a link template using the selection as the label and selects the URL", () => {
    expect(applyFormat(selecting("guide", 0, 5), "link")).toEqual({
      text: "[guide](https://)",
      selectionStart: 8,
      selectionEnd: 16,
    });
  });

  it("inserts a link template with a placeholder label when nothing is selected", () => {
    expect(applyFormat(caretAt("Wooden spoon", 12), "link")).toEqual({
      text: "Wooden spoon[link](https://)",
      selectionStart: 19,
      selectionEnd: 27,
    });
  });
});
