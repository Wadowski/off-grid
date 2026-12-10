// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { setNoteTodoRequestSchema } from "./set-note-todo-request-schema.js";

describe("setNoteTodoRequestSchema", () => {
  it("accepts an empty body, a null date and a date", () => {
    expect(setNoteTodoRequestSchema.safeParse({}).success).toBe(true);
    expect(setNoteTodoRequestSchema.safeParse({ dueOn: null }).success).toBe(true);
    expect(setNoteTodoRequestSchema.safeParse({ dueOn: "2026-12-20" }).success).toBe(true);
  });

  it("rejects an invalid date and unknown keys", () => {
    expect(setNoteTodoRequestSchema.safeParse({ dueOn: "2026-02-30" }).success).toBe(false);
    expect(setNoteTodoRequestSchema.safeParse({ dueOn: "2026-12-20", todo: true }).success).toBe(
      false,
    );
  });
});
