// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import type { NotificationItem, NotificationsInbox } from "./inbox-store/types.js";
import { toInboxResource } from "./to-inbox-resource.js";

const noticeOf = (id: string): NotificationItem => ({
  id,
  type: "event-reminder",
  category: "calendar",
  data: { eventId: `event-${id}` },
  createdAt: "2026-12-03T09:00:00Z",
  readAt: null,
});

const inboxWith = (overrides: Partial<NotificationsInbox> = {}): NotificationsInbox => ({
  items: [noticeOf("first")],
  filters: { unread: false },
  nextCursor: null,
  unreadCount: 1,
  total: 1,
  status: "ready",
  errorKind: undefined,
  sharedNotesSignal: 0,
  setFilters: vi.fn(),
  reload: vi.fn(async () => undefined),
  loadMore: vi.fn(async () => undefined),
  markRead: vi.fn(async () => undefined),
  markAllRead: vi.fn(async () => undefined),
  ...overrides,
});

describe("toInboxResource", () => {
  it("is loading while the inbox loads with no items", () => {
    expect(toInboxResource(inboxWith({ status: "loading", items: [] }))).toEqual({
      status: "loading",
    });
  });

  it("is ready with the items once the inbox has items, even while it reloads", () => {
    const inbox = inboxWith({ status: "loading" });

    expect(toInboxResource(inbox)).toEqual({ status: "ready", data: inbox.items });
  });

  it("is ready with no items once a loaded inbox is empty", () => {
    expect(toInboxResource(inboxWith({ status: "ready", items: [] }))).toEqual({
      status: "ready",
      data: [],
    });
  });
});
