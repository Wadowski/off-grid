// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { applyMentionPick } from "./apply-mention-pick.js";

describe("applyMentionPick", () => {
  it("replaces the typed @ and query with the name and a trailing space", () => {
    const result = applyMentionPick("Pasta @be", { start: 6, caret: 9, query: "be" }, "Ben");
    expect(result.content).toBe("Pasta @Ben ");
  });

  it("puts the caret after the inserted space", () => {
    const result = applyMentionPick("Pasta @be", { start: 6, caret: 9, query: "be" }, "Ben");
    expect(result.selection).toEqual({ start: 11, end: 11 });
  });

  it("keeps the text after the caret and places the caret after the inserted space", () => {
    const result = applyMentionPick("@b please", { start: 0, caret: 2, query: "b" }, "Ben");
    expect(result.content).toBe("@Ben  please");
    expect(result.selection).toEqual({ start: 5, end: 5 });
  });

  it("inserts a name with a space in it", () => {
    const result = applyMentionPick("@Ben N", { start: 0, caret: 6, query: "Ben N" }, "Ben Nowak");
    expect(result.content).toBe("@Ben Nowak ");
  });
});
