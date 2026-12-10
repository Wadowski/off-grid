// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { findOpenTodoItems } from "./find-open-todo-items.js";

describe("findOpenTodoItems", () => {
  it("returns the open items with their text", () => {
    expect(findOpenTodoItems("- [ ] Milk\n- [x] Bread\n- [ ] Eggs")).toEqual([
      { index: 0, text: "Milk" },
      { index: 2, text: "Eggs" },
    ]);
  });

  it("counts done items in the index", () => {
    expect(findOpenTodoItems("- [x] Bread\n- [ ] Milk")).toEqual([{ index: 1, text: "Milk" }]);
  });

  it("returns at most three open items", () => {
    expect(findOpenTodoItems("- [ ] a\n- [ ] b\n- [ ] c\n- [ ] d")).toEqual([
      { index: 0, text: "a" },
      { index: 1, text: "b" },
      { index: 2, text: "c" },
    ]);
  });

  it("ignores items inside a code block", () => {
    expect(findOpenTodoItems("```\n- [ ] hidden\n```\n- [ ] Milk")).toEqual([
      { index: 0, text: "Milk" },
    ]);
  });

  it("trims the text and drops CRLF endings", () => {
    expect(findOpenTodoItems("-  [ ]   Milk  \r\n")).toEqual([{ index: 0, text: "Milk" }]);
  });

  it("cuts the text at 200 characters", () => {
    const [item] = findOpenTodoItems(`- [ ] ${"a".repeat(250)}`);
    expect(item?.text.length).toBe(200);
  });

  it("returns no items when every item is done or there is no checklist", () => {
    expect(findOpenTodoItems("- [x] Bread\nNo list here")).toEqual([]);
  });
});
