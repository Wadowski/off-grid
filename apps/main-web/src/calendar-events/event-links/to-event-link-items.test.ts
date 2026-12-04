// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toEventLinkItems } from "./to-event-link-items.js";
import { DRIVE_ID, EVENT_LINK, FILE_ID, FILE_LINK, FOLDER_LINK, LINK_ID } from "./fixtures.js";
import type { EventLinkRecord } from "./types.js";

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
});
