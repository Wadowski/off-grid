// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteAccessSchema } from "./note-access-schema.js";
import { noteColorSchema } from "./note-color-schema.js";
import { noteContentSchema } from "./note-content-schema.js";
import { noteTagSchema } from "./note-tag-schema.js";
import { noteTitleSchema } from "./note-title-schema.js";

describe("noteTitleSchema", () => {
  it("accepts 200 characters and an empty title", () => {
    expect(noteTitleSchema.safeParse("a".repeat(200)).success).toBe(true);
    expect(noteTitleSchema.safeParse("").success).toBe(true);
  });

  it("rejects 201 characters", () => {
    expect(noteTitleSchema.safeParse("a".repeat(201)).success).toBe(false);
  });
});

describe("noteContentSchema", () => {
  it("accepts 200000 characters and rejects 200001", () => {
    expect(noteContentSchema.safeParse("a".repeat(200000)).success).toBe(true);
    expect(noteContentSchema.safeParse("a".repeat(200001)).success).toBe(false);
  });
});

describe("noteColorSchema", () => {
  it("accepts the palette tokens and rejects other values", () => {
    expect(noteColorSchema.safeParse("teal").success).toBe(true);
    expect(noteColorSchema.safeParse("#00ff00").success).toBe(false);
    expect(noteColorSchema.safeParse("purple").success).toBe(false);
  });
});

describe("noteTagSchema", () => {
  it.each(["a", "ąę_ü-1", "a".repeat(50)])("accepts %s", (tag) => {
    expect(noteTagSchema.safeParse(tag).success).toBe(true);
  });

  it.each(["a".repeat(51), "", "A", "a b", "#a"])("rejects %j", (tag) => {
    expect(noteTagSchema.safeParse(tag).success).toBe(false);
  });
});

describe("noteAccessSchema", () => {
  it("accepts view, edit and manage", () => {
    for (const access of ["view", "edit", "manage"]) {
      expect(noteAccessSchema.safeParse(access).success).toBe(true);
    }
    expect(noteAccessSchema.safeParse("admin").success).toBe(false);
  });
});
