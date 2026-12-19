// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isListCursorForSort } from "./is-list-cursor-for-sort.js";

describe("isListCursorForSort", () => {
  const id = randomUUID();

  it("accepts any text for a title sort", () => {
    expect(isListCursorForSort("title", { sortValue: "Books", id })).toBe(true);
  });

  it("accepts a timestamp and refuses a title for a date sort", () => {
    expect(isListCursorForSort("updatedAt", { sortValue: "2026-12-18T10:00:00.000Z", id })).toBe(
      true,
    );
    expect(isListCursorForSort("createdAt", { sortValue: "Books", id })).toBe(false);
  });
});
