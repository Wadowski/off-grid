// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { countChecklistItems } from "./count-checklist-items.js";

describe("countChecklistItems", () => {
  it("counts open and total items in mixed content", () => {
    expect(countChecklistItems("- [ ] a\n- [x] b\n- [ ] c\nplain text")).toEqual({
      openTodoCount: 2,
      totalTodoCount: 3,
    });
  });

  it("does not count items inside code", () => {
    expect(countChecklistItems("```\n- [ ] a\n```\n- [X] b")).toEqual({
      openTodoCount: 0,
      totalTodoCount: 1,
    });
  });

  it("returns zero for content without items", () => {
    expect(countChecklistItems("Packing list without a checklist")).toEqual({
      openTodoCount: 0,
      totalTodoCount: 0,
    });
  });
});
