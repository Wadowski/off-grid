// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { crossEntityLinkIdSchema } from "@offgrid/contracts";
import { describe, expect, it } from "vitest";
import { toEntityLinkItem } from "./to-entity-link-item.js";
import type { CrossEntityLink } from "./types.js";

const toEntityLinkItems = (links: readonly CrossEntityLink[], viewedEntityId: string) =>
  links.map((link) => toEntityLinkItem(link, viewedEntityId));

const LINK_ID = crossEntityLinkIdSchema.parse("c0a80b2e-4f1d-4e6a-8b7c-1d2e3f4a5b6c");
const LINK_ID_TWO = crossEntityLinkIdSchema.parse("e1b2c3d4-5f6a-4b7c-8d9e-0f1a2b3c4d5e");
const EVENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";
const FILE_ID = "7d2c9a10-5e3b-4f8c-a1d6-2b9e0c4f7a83";

const eventToFile: CrossEntityLink = {
  id: LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FILE_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Invoice.pdf",
  end: { type: "file", id: FILE_ID, title: "Invoice.pdf", isFolder: false },
};

const fileToEvent: CrossEntityLink = {
  id: LINK_ID_TWO,
  sourceType: "file",
  sourceId: FILE_ID,
  targetType: "calendar-event",
  targetId: EVENT_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Dentist",
  end: { type: "calendar-event", id: EVENT_ID, title: "Dentist" },
};

describe("toEntityLinkItem", () => {
  it("takes the other end from the typed end of each link and keeps the API order", () => {
    const items = toEntityLinkItems([eventToFile, fileToEvent], EVENT_ID);

    expect(items).toEqual([
      { id: LINK_ID, entityType: "file", isFolder: false, title: "Invoice.pdf" },
      { id: LINK_ID_TWO, entityType: "calendar-event", title: "Dentist" },
    ]);
  });

  it("shows the same other end when the link is seen from the other side", () => {
    const [fromEvent] = toEntityLinkItems([eventToFile], EVENT_ID);
    const [fromFile] = toEntityLinkItems([eventToFile], FILE_ID);

    expect(fromEvent).toEqual(fromFile);
  });

  it("falls back to the source and target when the end is missing", () => {
    const withoutEnd: CrossEntityLink = { ...eventToFile, end: undefined };

    expect(toEntityLinkItems([withoutEnd], EVENT_ID)).toEqual([
      { id: LINK_ID, entityType: "file", title: "Invoice.pdf" },
    ]);
    expect(toEntityLinkItems([withoutEnd], FILE_ID)).toEqual([
      { id: LINK_ID, entityType: "calendar-event", title: "Invoice.pdf" },
    ]);
  });

  it("keeps a folder end as a folder", () => {
    const folder: CrossEntityLink = {
      ...eventToFile,
      end: { type: "file", id: FILE_ID, title: "Receipts", isFolder: true },
    };

    expect(toEntityLinkItems([folder], EVENT_ID)).toEqual([
      { id: LINK_ID, entityType: "file", isFolder: true, title: "Receipts" },
    ]);
  });
});
