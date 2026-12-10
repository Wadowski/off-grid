// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applyTodoToggle } from "./apply-todo-toggle.js";

describe("applyTodoToggle", () => {
  it("ticks only the item at the given index and keeps the other lines", () => {
    expect(applyTodoToggle("- [ ] Passport\n- [ ] Charger", 1, true)).toBe(
      "- [ ] Passport\n- [x] Charger",
    );
  });

  it("unticks an uppercase X", () => {
    expect(applyTodoToggle("* [X] Passport", 0, false)).toBe("* [ ] Passport");
  });

  it("leaves a checklist-looking line inside a code block untouched", () => {
    const content = "```\n- [ ] Code\n```\n- [ ] Real";

    expect(applyTodoToggle(content, 0, true)).toBe("```\n- [ ] Code\n```\n- [x] Real");
  });

  it("returns the content unchanged when the index is out of range", () => {
    expect(applyTodoToggle("- [ ] Passport", 4, true)).toBe("- [ ] Passport");
  });
});
