// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toEntityLinkItems } from "./to-entity-link-items.js";
import type { FileLink } from "./types.js";

const eventLink = (id: string, eventId: string, title: string) =>
  ({ id, end: { type: "calendar-event", id: eventId, title } }) as unknown as FileLink;

const fileLink = (id: string, title: string, isFolder: boolean) =>
  ({ id, end: { type: "file", id: `${id}-end`, title, isFolder } }) as unknown as FileLink;

describe("toEntityLinkItems", () => {
  it("maps calendar event and file ends in order, using the other end's title", () => {
    const items = toEntityLinkItems(
      [eventLink("l1", "e1", "Dentist"), fileLink("l2", "Plan.pdf", false)],
      vi.fn(),
    );

    expect(items.map((item) => [item.id, item.entityType, item.title])).toEqual([
      ["l1", "calendar-event", "Dentist"],
      ["l2", "file", "Plan.pdf"],
    ]);
  });

  it("marks a folder end as a folder", () => {
    const [item] = toEntityLinkItems([fileLink("l1", "Photos", true)], vi.fn());

    expect(item?.isFolder).toBe(true);
  });

  it("opens the event when an event row is activated, and gives file rows no action", () => {
    const openEvent = vi.fn();
    const [eventItem, fileItem] = toEntityLinkItems(
      [eventLink("l1", "e1", "Dentist"), fileLink("l2", "Plan.pdf", false)],
      openEvent,
    );

    eventItem?.onActivate?.();

    expect(openEvent).toHaveBeenCalledWith("e1");
    expect(fileItem?.onActivate).toBeUndefined();
  });

  it("skips a link that has no other end", () => {
    const items = toEntityLinkItems([{ id: "l1" } as unknown as FileLink], vi.fn());

    expect(items).toEqual([]);
  });
});
