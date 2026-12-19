// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createCrossEntityLinkRequestSchema } from "./create-cross-entity-link-request-schema.js";
import { crossEntityLinkListQuerySchema } from "./cross-entity-link-list-query-schema.js";
import { crossEntityLinkListSchema } from "./cross-entity-link-list-schema.js";
import { crossEntityLinkParamsSchema } from "./cross-entity-link-params-schema.js";
import { crossEntityLinkEndSchema } from "./cross-entity-link-end-schema.js";

const driveId = randomUUID();

const link = {
  id: randomUUID(),
  sourceType: "calendar-event",
  sourceId: randomUUID(),
  targetType: "calendar-event",
  targetId: randomUUID(),
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Dentist",
  canRemove: true,
};

describe("createCrossEntityLinkRequestSchema", () => {
  it("accepts two calendar events", () => {
    expect(createCrossEntityLinkRequestSchema.parse(link)).toEqual({
      sourceType: link.sourceType,
      sourceId: link.sourceId,
      targetType: link.targetType,
      targetId: link.targetId,
    });
  });

  it("rejects an entity type that is not linkable", () => {
    expect(() =>
      createCrossEntityLinkRequestSchema.parse({ ...link, targetType: "folder" }),
    ).toThrow();
  });

  it("accepts a note end paired with a file or a calendar event", () => {
    expect(
      createCrossEntityLinkRequestSchema.parse({ ...link, sourceType: "note" }).sourceType,
    ).toBe("note");
    expect(
      createCrossEntityLinkRequestSchema.parse({ ...link, targetType: "note", sourceType: "file" })
        .targetType,
    ).toBe("note");
  });

  it("rejects a link that joins two notes", () => {
    expect(() =>
      createCrossEntityLinkRequestSchema.parse({ ...link, sourceType: "note", targetType: "note" }),
    ).toThrow();
  });

  it("rejects an entity id that is not a uuid", () => {
    expect(() =>
      createCrossEntityLinkRequestSchema.parse({ ...link, targetId: "not-a-uuid" }),
    ).toThrow();
  });

  it("accepts a file end in either position", () => {
    expect(
      createCrossEntityLinkRequestSchema.parse({
        ...link,
        sourceType: "file",
        targetType: "calendar-event",
      }).sourceType,
    ).toBe("file");
    expect(
      createCrossEntityLinkRequestSchema.parse({
        ...link,
        sourceType: "calendar-event",
        targetType: "file",
      }).targetType,
    ).toBe("file");
  });

  it("accepts a file pair", () => {
    expect(
      createCrossEntityLinkRequestSchema.parse({
        ...link,
        sourceType: "file",
        targetType: "file",
      }).targetType,
    ).toBe("file");
  });

  it("drops a title sent in the request", () => {
    expect(createCrossEntityLinkRequestSchema.parse(link)).not.toHaveProperty("title");
  });
});

describe("crossEntityLinkListQuerySchema", () => {
  it("requires an entity type and id", () => {
    expect(() => crossEntityLinkListQuerySchema.parse({ entityType: "calendar-event" })).toThrow();
  });

  it("accepts a file as the entity type", () => {
    expect(
      crossEntityLinkListQuerySchema.parse({ entityType: "file", entityId: link.sourceId })
        .entityType,
    ).toBe("file");
  });
});

describe("crossEntityLinkEndSchema", () => {
  it("accepts a calendar event end with a title", () => {
    expect(
      crossEntityLinkEndSchema.parse({
        type: "calendar-event",
        id: link.targetId,
        title: "Dentist",
      }).title,
    ).toBe("Dentist");
  });

  it("accepts a file end with isFolder", () => {
    expect(
      crossEntityLinkEndSchema.parse({
        type: "file",
        id: link.targetId,
        title: "Invoice.pdf",
        isFolder: false,
        driveId,
      }).type,
    ).toBe("file");
  });

  it("accepts a folder as a file end with isFolder true", () => {
    expect(
      crossEntityLinkEndSchema.parse({
        type: "file",
        id: link.targetId,
        title: "Receipts",
        isFolder: true,
        driveId,
      }),
    ).toMatchObject({ isFolder: true });
  });

  it("refuses a file name with a slash", () => {
    expect(() =>
      crossEntityLinkEndSchema.parse({
        type: "file",
        id: link.targetId,
        title: "a/b.pdf",
        isFolder: false,
        driveId,
      }),
    ).toThrow();
  });

  it("refuses a file end without driveId", () => {
    expect(() =>
      crossEntityLinkEndSchema.parse({
        type: "file",
        id: link.targetId,
        title: "Invoice.pdf",
        isFolder: false,
      }),
    ).toThrow();
  });

  it("refuses a file end without isFolder", () => {
    expect(() =>
      crossEntityLinkEndSchema.parse({ type: "file", id: link.targetId, title: "Invoice.pdf" }),
    ).toThrow();
  });

  it("accepts a note end with an empty title", () => {
    expect(crossEntityLinkEndSchema.parse({ type: "note", id: link.targetId, title: "" })).toEqual({
      type: "note",
      id: link.targetId,
      title: "",
    });
  });

  it("accepts a list end with an empty title", () => {
    expect(crossEntityLinkEndSchema.parse({ type: "list", id: link.targetId, title: "" })).toEqual({
      type: "list",
      id: link.targetId,
      title: "",
    });
  });

  it("refuses an unknown end type", () => {
    expect(() =>
      crossEntityLinkEndSchema.parse({ type: "item", id: link.targetId, title: "Item" }),
    ).toThrow();
  });
});

describe("crossEntityLinkParamsSchema", () => {
  it("rejects a link id that is not a uuid", () => {
    expect(() => crossEntityLinkParamsSchema.parse({ id: "x" })).toThrow();
  });
});

describe("crossEntityLinkListSchema", () => {
  it("carries the title of the other end on each link", () => {
    expect(crossEntityLinkListSchema.parse({ links: [link] }).links[0]?.title).toBe("Dentist");
  });

  it("rejects a link without a title", () => {
    const untitled = { ...link, title: undefined };
    expect(() => crossEntityLinkListSchema.parse({ links: [untitled] })).toThrow();
  });

  it("carries whether the caller can remove each link", () => {
    expect(
      crossEntityLinkListSchema.parse({ links: [{ ...link, canRemove: false }] }).links[0]
        ?.canRemove,
    ).toBe(false);
  });

  it("rejects a link without canRemove", () => {
    const { canRemove, ...undecided } = link;
    expect(() => crossEntityLinkListSchema.parse({ links: [undecided] })).toThrow();
    expect(canRemove).toBe(true);
  });

  it("keeps the current calendar event response shape valid", () => {
    const { title, ...legacyLink } = link;
    expect(
      crossEntityLinkListSchema.parse({ links: [{ ...legacyLink, title }] }).links,
    ).toHaveLength(1);
  });

  it("parses a file link item with its typed end", () => {
    const fileLink = {
      ...link,
      sourceType: "calendar-event",
      targetType: "file",
      title: "Invoice.pdf",
      end: { type: "file", id: link.targetId, title: "Invoice.pdf", isFolder: false, driveId },
    };
    expect(crossEntityLinkListSchema.parse({ links: [fileLink] }).links[0]?.end).toMatchObject({
      type: "file",
      isFolder: false,
    });
  });

  it("parses an event link item with its typed end", () => {
    const eventLink = {
      ...link,
      end: { type: "calendar-event", id: link.targetId, title: "Dentist" },
    };
    expect(crossEntityLinkListSchema.parse({ links: [eventLink] }).links[0]?.end?.type).toBe(
      "calendar-event",
    );
  });

  it("refuses a file link item whose end title is not a valid file name", () => {
    const badLink = {
      ...link,
      title: "bad/name",
      end: { type: "file", id: link.targetId, title: "bad/name", isFolder: false, driveId },
    };
    expect(() => crossEntityLinkListSchema.parse({ links: [badLink] })).toThrow();
  });
});
