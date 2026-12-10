// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toTodoCount } from "./to-todo-count.js";
import type { OwnerCollections } from "./types.js";

const ownerWithTodo = (todo: number): OwnerCollections => ({
  status: "ready",
  folders: [],
  counts: { all: 0, pinned: 0, archived: 0, todo },
  trashCount: 0,
});

describe("toTodoCount", () => {
  it("sums the to-do counts of the personal space and every family", () => {
    expect(toTodoCount({ personal: ownerWithTodo(2), familyA: ownerWithTodo(1) })).toBe(3);
  });

  it("is zero when no owner has notes with open items", () => {
    expect(toTodoCount({})).toBe(0);
  });
});
