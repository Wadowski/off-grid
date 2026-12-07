// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toEventLinkItems } from "./to-event-link-items.js";
import type { EventLinkRecord } from "./types.js";

const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
const EVENT_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
const LINKED_EVENT_ID = "c2d3e4f5-a6b7-4c8d-9e0f-1a2b3c4d5e6f";
const FOLDER_ID = "d3e4f5a6-b7c8-4d9e-8f0a-2b3c4d5e6f70";
const LINK_ID = "e4f5a6b7-c8d9-4e0f-9a1b-3c4d5e6f7081";
const EVENT_LINK_ID = "f5a6b7c8-d9e0-4f1a-8b2c-4d5e6f708192";
const FOLDER_LINK_ID = "a6b7c8d9-e0f1-4a2b-9c3d-5e6f708192a3";

const FILE_LINK = {
  id: LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FILE_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Plan.pdf",
  end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
} as EventLinkRecord;

const FOLDER_LINK = {
  id: FOLDER_LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FOLDER_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Taxes",
  end: { type: "file", id: FOLDER_ID, title: "Taxes", isFolder: true, driveId: DRIVE_ID },
} as EventLinkRecord;

const EVENT_LINK = {
  id: EVENT_LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "calendar-event",
  targetId: LINKED_EVENT_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Checkup",
  end: { type: "calendar-event", id: LINKED_EVENT_ID, title: "Checkup" },
} as EventLinkRecord;

const actions = () => ({ openEvent: vi.fn(), openFile: vi.fn() });

describe("toEventLinkItems", () => {
  it("maps a file end to a file item with its id and title", () => {
    const [item] = toEventLinkItems([FILE_LINK], actions());

    expect(item).toMatchObject({
      id: LINK_ID,
      entityType: "file",
      isFolder: false,
      title: "Plan.pdf",
    });
  });

  it("maps a folder end to a file item flagged as a folder", () => {
    const [item] = toEventLinkItems([FOLDER_LINK], actions());

    expect(item).toMatchObject({ entityType: "file", isFolder: true, title: "Taxes" });
  });

  it("maps a calendar event end to an event item", () => {
    const [item] = toEventLinkItems([EVENT_LINK], actions());

    expect(item).toMatchObject({ entityType: "calendar-event", title: "Checkup" });
    expect(item).not.toHaveProperty("isFolder");
  });

  it("drops a link that has no other end", () => {
    const withoutEnd = { ...FILE_LINK, end: undefined } as EventLinkRecord;

    expect(toEventLinkItems([withoutEnd], actions())).toEqual([]);
  });

  it("opens a file with the drive id and file id of its end, without another request", () => {
    const callbacks = actions();
    const [item] = toEventLinkItems([FILE_LINK], callbacks);

    item?.onActivate?.();

    expect(callbacks.openFile).toHaveBeenCalledWith(DRIVE_ID, FILE_ID);
    expect(callbacks.openEvent).not.toHaveBeenCalled();
  });

  it("opens a linked event by its id", () => {
    const callbacks = actions();
    const [item] = toEventLinkItems([EVENT_LINK], callbacks);

    item?.onActivate?.();

    expect(callbacks.openEvent).toHaveBeenCalledWith(EVENT_LINK.end?.id);
    expect(callbacks.openFile).not.toHaveBeenCalled();
  });

  it("sets onRemove only on links the caller can remove, and requests the removal by link id", () => {
    const requestRemove = vi.fn();
    const removable = { ...FILE_LINK, canRemove: true } as EventLinkRecord;
    const locked = { ...EVENT_LINK, canRemove: false } as EventLinkRecord;

    const [first, second] = toEventLinkItems([removable, locked], {
      ...actions(),
      requestRemove,
    });
    first?.onRemove?.();

    expect(second?.onRemove).toBeUndefined();
    expect(requestRemove).toHaveBeenCalledWith({ id: LINK_ID, title: "Plan.pdf" });
  });

  it("sets no onRemove without a remove request handler", () => {
    const removable = { ...FILE_LINK, canRemove: true } as EventLinkRecord;

    const [item] = toEventLinkItems([removable], actions());

    expect(item?.onRemove).toBeUndefined();
  });
});
