// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toNoteLinkItems } from "./to-note-link-items.js";
import type { NoteLinkActions, NoteLinkRecord } from "./types.js";

const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
const EVENT_ID = "c2d3e4f5-a6b7-4c8d-9e0f-1a2b3c4d5e6f";
const NOTE_ID = "d3e4f5a6-b7c8-4d9e-8f0a-2b3c4d5e6f70";

const fileLink = (canRemove: boolean): NoteLinkRecord =>
  ({
    id: "link-file",
    canRemove,
    title: "Plan.pdf",
    end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
  }) as NoteLinkRecord;

const eventLink = (): NoteLinkRecord =>
  ({
    id: "link-event",
    canRemove: true,
    title: "Flight",
    end: { type: "calendar-event", id: EVENT_ID, title: "Flight" },
  }) as NoteLinkRecord;

const hiddenLink = (): NoteLinkRecord =>
  ({ id: "link-hidden", canRemove: true, title: "Hidden" }) as NoteLinkRecord;

const noteLink = (): NoteLinkRecord =>
  ({
    id: "link-note",
    canRemove: true,
    title: "Packing",
    end: { type: "note", id: NOTE_ID, title: "Packing" },
  }) as NoteLinkRecord;

const actions = (overrides: Partial<NoteLinkActions> = {}): NoteLinkActions => ({
  openEvent: vi.fn(),
  openFile: vi.fn(),
  requestRemove: vi.fn(),
  ...overrides,
});

describe("toNoteLinkItems", () => {
  it("maps a file link and an event link to rows that open their target", () => {
    const openFile = vi.fn();
    const openEvent = vi.fn();
    const [file, event] = toNoteLinkItems(
      [fileLink(false), eventLink()],
      actions({ openFile, openEvent }),
    );

    file?.onActivate?.();
    event?.onActivate?.();

    expect(file).toMatchObject({ entityType: "file", isFolder: false, title: "Plan.pdf" });
    expect(openFile).toHaveBeenCalledWith(DRIVE_ID, FILE_ID);
    expect(event).toMatchObject({ entityType: "calendar-event", title: "Flight" });
    expect(openEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it("drops links whose other end is hidden and note-to-note links", () => {
    const items = toNoteLinkItems([hiddenLink(), noteLink(), eventLink()], actions());

    expect(items.map((item) => item.id)).toEqual(["link-event"]);
  });

  it("offers remove only for links the caller can remove when removal is allowed", () => {
    const requestRemove = vi.fn();
    const [removable, notRemovable] = toNoteLinkItems(
      [eventLink(), fileLink(false)],
      actions({ requestRemove }),
    );

    removable?.onRemove?.();

    expect(requestRemove).toHaveBeenCalledWith({ id: "link-event", title: "Flight" });
    expect(notRemovable?.onRemove).toBeUndefined();
  });

  it("offers no remove on any row when removal is not allowed", () => {
    const items = toNoteLinkItems(
      [eventLink(), fileLink(true)],
      actions({ requestRemove: undefined }),
    );

    expect(items.every((item) => item.onRemove === undefined)).toBe(true);
  });
});
