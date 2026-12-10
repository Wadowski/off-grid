// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteListQuerySchema } from "./note-list-query-schema.js";
import { noteTrashListQuerySchema } from "./note-trash-list-query-schema.js";

const ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";

describe("noteListQuerySchema", () => {
  it("applies the defaults", () => {
    expect(noteListQuerySchema.parse({})).toEqual({
      limit: 50,
      sort: "updated",
      direction: "desc",
      archived: false,
    });
  });

  it("bounds the limit between 1 and 200", () => {
    expect(noteListQuerySchema.safeParse({ limit: "0" }).success).toBe(false);
    expect(noteListQuerySchema.safeParse({ limit: "201" }).success).toBe(false);
    expect(noteListQuerySchema.parse({ limit: "200" }).limit).toBe(200);
  });

  it("keeps the string false as false", () => {
    expect(noteListQuerySchema.parse({ archived: "false" }).archived).toBe(false);
    expect(noteListQuerySchema.parse({ archived: "true" }).archived).toBe(true);
    expect(noteListQuerySchema.parse({ pinned: "false" }).pinned).toBe(false);
    expect(noteListQuerySchema.safeParse({ pinned: "yes" }).success).toBe(false);
  });

  it("accepts a repeatable tag and at most ten", () => {
    expect(noteListQuerySchema.parse({ tag: ["a", "b"] }).tag).toEqual(["a", "b"]);
    expect(noteListQuerySchema.parse({ tag: "a" }).tag).toEqual(["a"]);
    expect(
      noteListQuerySchema.safeParse({ tag: Array.from({ length: 11 }, (_, i) => `t${i}`) }).success,
    ).toBe(false);
  });

  it("trims the search text and bounds it between 1 and 200 characters", () => {
    expect(noteListQuerySchema.parse({ q: "  gift  " }).q).toBe("gift");
    expect(noteListQuerySchema.safeParse({ q: "   " }).success).toBe(false);
    expect(noteListQuerySchema.safeParse({ q: "a".repeat(201) }).success).toBe(false);
    expect(noteListQuerySchema.parse({ q: "a".repeat(200) }).q).toHaveLength(200);
  });

  it("accepts the to-do filter and the due sort", () => {
    expect(
      noteListQuerySchema.parse({ todo: "true", sort: "due", direction: "asc" }),
    ).toMatchObject({ todo: true, sort: "due", direction: "asc" });
    expect(noteListQuerySchema.safeParse({ todo: "yes" }).success).toBe(false);
  });

  it("rejects unknown keys and a cursor longer than 512", () => {
    expect(noteListQuerySchema.safeParse({ owner: ID }).success).toBe(false);
    expect(noteListQuerySchema.safeParse({ cursor: "c".repeat(513) }).success).toBe(false);
  });
});

describe("noteTrashListQuerySchema", () => {
  it("accepts only cursor and limit", () => {
    expect(noteTrashListQuerySchema.safeParse({ limit: "10" }).success).toBe(true);
    expect(noteTrashListQuerySchema.safeParse({ sort: "updated" }).success).toBe(false);
  });
});
