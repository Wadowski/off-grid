// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toEntityLinkItems } from "./to-entity-link-items.js";
import type { EntityLinkActions, EntityLinkRecord } from "./types.js";

const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const FOLDER_ID = "d3e4f5a6-b7c8-4d9e-8f0a-2b3c4d5e6f70";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
const EVENT_ID = "c2d3e4f5-a6b7-4c8d-9e0f-1a2b3c4d5e6f";
const NOTE_ID = "f5a6b7c8-d9e0-4f1a-8b2c-4d5e6f708192";
const LIST_ID = "a6b7c8d9-e0f1-4a2b-9c3d-5e6f708192a3";

const fileLink = (canRemove = true): EntityLinkRecord =>
  ({
    id: "link-file",
    canRemove,
    title: "Plan.pdf",
    end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
  }) as EntityLinkRecord;

const folderLink = (): EntityLinkRecord =>
  ({
    id: "link-folder",
    canRemove: true,
    title: "Taxes",
    end: { type: "file", id: FOLDER_ID, title: "Taxes", isFolder: true, driveId: DRIVE_ID },
  }) as EntityLinkRecord;

const eventLink = (): EntityLinkRecord =>
  ({
    id: "link-event",
    canRemove: true,
    title: "Flight",
    end: { type: "calendar-event", id: EVENT_ID, title: "Flight" },
  }) as EntityLinkRecord;

const noteLink = (): EntityLinkRecord =>
  ({
    id: "link-note",
    canRemove: true,
    title: "Packing",
    end: { type: "note", id: NOTE_ID, title: "Packing" },
  }) as EntityLinkRecord;

const listLink = (): EntityLinkRecord =>
  ({
    id: "link-list",
    canRemove: true,
    title: "Groceries",
    end: { type: "list", id: LIST_ID, title: "Groceries" },
  }) as EntityLinkRecord;

const hiddenLink = (): EntityLinkRecord =>
  ({ id: "link-hidden", canRemove: true, title: "Hidden" }) as EntityLinkRecord;

const actions = (overrides: Partial<EntityLinkActions> = {}): EntityLinkActions => ({
  openEvent: vi.fn(),
  openNote: vi.fn(),
  openList: vi.fn(),
  openFile: vi.fn(),
  requestRemove: vi.fn(),
  ...overrides,
});

describe("toEntityLinkItems", () => {
  it("maps a file end and a calendar event end in order, using the other end's title", () => {
    const items = toEntityLinkItems([fileLink(), eventLink()], actions());

    expect(items).toMatchObject([
      { id: "link-file", entityType: "file", isFolder: false, title: "Plan.pdf" },
      { id: "link-event", entityType: "calendar-event", title: "Flight" },
    ]);
  });

  it("marks a folder end as a folder", () => {
    const [item] = toEntityLinkItems([folderLink()], actions());

    expect(item).toMatchObject({ entityType: "file", isFolder: true, title: "Taxes" });
  });

  it("opens the file with its drive id and file id when the file row is activated", () => {
    const openFile = vi.fn();
    const [item] = toEntityLinkItems([fileLink()], actions({ openFile }));

    item?.onActivate?.();

    expect(openFile).toHaveBeenCalledWith(DRIVE_ID, FILE_ID);
  });

  it("gives a file row no activation when no file opener is given", () => {
    const [item] = toEntityLinkItems([fileLink()], actions({ openFile: undefined }));

    expect(item).not.toHaveProperty("onActivate");
  });

  it("opens a linked event by its id", () => {
    const openEvent = vi.fn();
    const [, item] = toEntityLinkItems([fileLink(), eventLink()], actions({ openEvent }));

    item?.onActivate?.();

    expect(openEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it("maps a note end with its title and opens it by its id", () => {
    const openNote = vi.fn();
    const [item] = toEntityLinkItems([noteLink()], actions({ openNote }));

    expect(item).toMatchObject({ id: "link-note", entityType: "note", title: "Packing" });
    item?.onActivate?.();
    expect(openNote).toHaveBeenCalledWith(NOTE_ID);
  });

  it("maps a list end with its title and opens the list, not an event", () => {
    const openList = vi.fn();
    const openEvent = vi.fn();
    const [item] = toEntityLinkItems([listLink()], actions({ openList, openEvent }));

    expect(item).toMatchObject({ id: "link-list", entityType: "list", title: "Groceries" });
    item?.onActivate?.();
    expect(openList).toHaveBeenCalledWith(LIST_ID);
    expect(openEvent).not.toHaveBeenCalled();
  });

  it("drops a link that has no other end", () => {
    const items = toEntityLinkItems([hiddenLink(), eventLink()], actions());

    expect(items.map((item) => item.id)).toEqual(["link-event"]);
  });

  it("sets onRemove on a note link the caller can remove", () => {
    const requestRemove = vi.fn();
    const [item] = toEntityLinkItems([noteLink()], actions({ requestRemove }));

    item?.onRemove?.();

    expect(requestRemove).toHaveBeenCalledWith({ id: "link-note", title: "Packing" });
  });

  it("sets onRemove only on links the caller can remove", () => {
    const requestRemove = vi.fn();
    const [removable, notRemovable] = toEntityLinkItems(
      [eventLink(), fileLink(false)],
      actions({ requestRemove }),
    );

    removable?.onRemove?.();

    expect(requestRemove).toHaveBeenCalledWith({ id: "link-event", title: "Flight" });
    expect(notRemovable?.onRemove).toBeUndefined();
  });

  it("sets no onRemove without a remove request handler", () => {
    const items = toEntityLinkItems(
      [eventLink(), fileLink()],
      actions({ requestRemove: undefined }),
    );

    expect(items.every((item) => item.onRemove === undefined)).toBe(true);
  });
});
