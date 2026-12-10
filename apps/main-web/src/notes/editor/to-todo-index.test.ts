// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toTodoIndex } from "./to-todo-index.js";

describe("toTodoIndex", () => {
  it("numbers the checklist items of a plain list in line order", () => {
    const content = "- [ ] Passport\n- [x] Charger\n- [ ] Socks";

    expect(toTodoIndex(content, 1)).toBe(0);
    expect(toTodoIndex(content, 2)).toBe(1);
    expect(toTodoIndex(content, 3)).toBe(2);
  });

  it("counts a nested checklist item like any other item", () => {
    const content = "- [ ] Packing\n  - [x] Shoes\n- [ ] Tickets";

    expect(toTodoIndex(content, 2)).toBe(1);
    expect(toTodoIndex(content, 3)).toBe(2);
  });

  it("accepts every bullet marker and an uppercase X", () => {
    const content = "* [ ] Star\n+ [X] Plus\n- [ ] Dash";

    expect(toTodoIndex(content, 1)).toBe(0);
    expect(toTodoIndex(content, 2)).toBe(1);
    expect(toTodoIndex(content, 3)).toBe(2);
  });

  it("skips checklist lines inside fenced code", () => {
    const content = "- [ ] First\n```\n- [ ] Not a task\n```\n- [ ] Second";

    expect(toTodoIndex(content, 5)).toBe(1);
    expect(toTodoIndex(content, 3)).toBeNull();
  });

  it("does not count an ordered list item or a plain bullet", () => {
    const content = "1. [ ] Ordered\n- Plain bullet\n- [ ] Real task";

    expect(toTodoIndex(content, 1)).toBeNull();
    expect(toTodoIndex(content, 2)).toBeNull();
    expect(toTodoIndex(content, 3)).toBe(0);
  });

  it("returns null for a task inside a blockquote, which the server does not count", () => {
    expect(toTodoIndex("> - [ ] Quoted", 1)).toBeNull();
  });
});
