// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { linkableEntityTypeSchema } from "./linkable-entity-type-schema.js";

describe("linkableEntityTypeSchema", () => {
  it("accepts calendar events, files, lists and notes", () => {
    expect(linkableEntityTypeSchema.parse("calendar-event")).toBe("calendar-event");
    expect(linkableEntityTypeSchema.parse("file")).toBe("file");
    expect(linkableEntityTypeSchema.parse("list")).toBe("list");
    expect(linkableEntityTypeSchema.parse("note")).toBe("note");
  });

  it.each(["item", "", 3])("refuses %j", (value) => {
    expect(() => linkableEntityTypeSchema.parse(value)).toThrow();
  });
});
