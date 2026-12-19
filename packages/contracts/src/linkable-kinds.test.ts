// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { createCrossEntityLinkRequestSchema } from "./create-cross-entity-link-request-schema.js";
import { crossEntityLinkEndSchema } from "./cross-entity-link-end-schema.js";
import { isLinkablePair } from "./is-linkable-pair.js";
import { linkableEntityTypeSchema } from "./linkable-entity-type-schema.js";
import { linkableKinds } from "./linkable-kinds.js";

const uuid = "11111111-1111-4111-8111-111111111111";
const kinds = ["calendar-event", "file", "list", "note"] as const;

describe("linkable kind registry", () => {
  it("derives the type enum from the registry", () => {
    expect(linkableEntityTypeSchema.options).toEqual(linkableKinds.map((kind) => kind.type));
  });

  it("derives the end union from the registry", () => {
    expect(crossEntityLinkEndSchema.options.map((option) => option.shape.type.value)).toEqual(
      kinds,
    );
  });

  it("refuses note with note and list with list, and allows every other pair", () => {
    const allowed = kinds.flatMap((source) =>
      kinds
        .filter((target) => isLinkablePair(source, target))
        .map((target) => `${source}>${target}`),
    );
    expect(allowed.sort()).toEqual(
      [
        "calendar-event>calendar-event",
        "calendar-event>file",
        "calendar-event>list",
        "calendar-event>note",
        "file>calendar-event",
        "file>file",
        "file>list",
        "file>note",
        "list>calendar-event",
        "list>file",
        "list>note",
        "note>calendar-event",
        "note>file",
        "note>list",
      ].sort(),
    );
  });

  it("refuses a note linked to a note at the request boundary", () => {
    const result = createCrossEntityLinkRequestSchema.safeParse({
      sourceType: "note",
      sourceId: uuid,
      targetType: "note",
      targetId: uuid,
    });
    expect(result.success).toBe(false);
  });

  it("refuses a list linked to a list at the request boundary", () => {
    const result = createCrossEntityLinkRequestSchema.safeParse({
      sourceType: "list",
      sourceId: uuid,
      targetType: "list",
      targetId: uuid,
    });
    expect(result.success).toBe(false);
  });

  it("accepts a list linked to a note at the request boundary", () => {
    const result = createCrossEntityLinkRequestSchema.safeParse({
      sourceType: "list",
      sourceId: uuid,
      targetType: "note",
      targetId: uuid,
    });
    expect(result.success).toBe(true);
  });

  it("accepts a file linked to a note at the request boundary", () => {
    const result = createCrossEntityLinkRequestSchema.safeParse({
      sourceType: "file",
      sourceId: uuid,
      targetType: "note",
      targetId: uuid,
    });
    expect(result.success).toBe(true);
  });

  it("keeps the calendar event title minimum and allows an empty note title", () => {
    expect(() =>
      crossEntityLinkEndSchema.parse({ type: "calendar-event", id: uuid, title: "" }),
    ).toThrow();
    expect(crossEntityLinkEndSchema.parse({ type: "note", id: uuid, title: "" })).toEqual({
      type: "note",
      id: uuid,
      title: "",
    });
    expect(crossEntityLinkEndSchema.parse({ type: "list", id: uuid, title: "" })).toEqual({
      type: "list",
      id: uuid,
      title: "",
    });
  });
});
