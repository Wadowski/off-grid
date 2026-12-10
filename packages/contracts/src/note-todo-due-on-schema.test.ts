// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteTodoDueOnSchema } from "./note-todo-due-on-schema.js";

describe("noteTodoDueOnSchema", () => {
  it("accepts a real calendar day in YYYY-MM-DD form", () => {
    expect(noteTodoDueOnSchema.safeParse("2026-12-20").success).toBe(true);
    expect(noteTodoDueOnSchema.safeParse("2028-02-29").success).toBe(true);
  });

  it("rejects a day that does not exist", () => {
    expect(noteTodoDueOnSchema.safeParse("2026-02-30").success).toBe(false);
    expect(noteTodoDueOnSchema.safeParse("2027-02-29").success).toBe(false);
  });

  it("rejects any other form, including a timestamp", () => {
    expect(noteTodoDueOnSchema.safeParse("20-12-2026").success).toBe(false);
    expect(noteTodoDueOnSchema.safeParse("2026-1-5").success).toBe(false);
    expect(noteTodoDueOnSchema.safeParse("2026-12-20T00:00:00Z").success).toBe(false);
  });
});
