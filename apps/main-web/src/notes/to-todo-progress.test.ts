// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toTodoProgress } from "./to-todo-progress.js";

describe("toTodoProgress", () => {
  it("counts the done items and the rounded percent", () => {
    expect(toTodoProgress(1, 3)).toEqual({ done: 2, total: 3, percent: 67 });
  });

  it("reports zero percent when a note has no to-dos", () => {
    expect(toTodoProgress(0, 0)).toEqual({ done: 0, total: 0, percent: 0 });
  });

  it("reports full progress when every item is done", () => {
    expect(toTodoProgress(0, 4)).toEqual({ done: 4, total: 4, percent: 100 });
  });
});
