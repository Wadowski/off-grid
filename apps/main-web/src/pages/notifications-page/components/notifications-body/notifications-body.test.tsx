// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DayGroup } from "../../../../notifications/types.js";
import type {
  NotificationItem,
  NotificationsInbox,
} from "../../../../notifications/inbox-store/types.js";
import { NotificationsBody } from "./notifications-body.js";

const SKELETON_DELAY_MS = 150;

const noticeOf = (id: string): NotificationItem => ({
  id,
  type: "event-reminder",
  category: "calendar",
  data: { eventId: `event-${id}` },
  createdAt: new Date().toISOString(),
  readAt: null,
});

const inboxWith = (overrides: Partial<NotificationsInbox> = {}): NotificationsInbox => {
  const items = [noticeOf("first"), noticeOf("second")];
  return {
    items,
    filters: { unread: false },
    nextCursor: null,
    unreadCount: items.length,
    total: items.length,
    status: "ready",
    errorKind: undefined,
    sharedNotesSignal: 0,
    setFilters: vi.fn(),
    reload: vi.fn(async () => undefined),
    loadMore: vi.fn(async () => undefined),
    markRead: vi.fn(async () => undefined),
    markAllRead: vi.fn(async () => undefined),
    ...overrides,
  };
};

const groupsOf = (items: readonly NotificationItem[]): DayGroup<NotificationItem>[] => [
  { dateKey: "2026-12-03", label: { value: "Today" }, items },
];

const renderBody = (inbox: NotificationsInbox) =>
  render(
    <NotificationsBody
      layout="desktop"
      inbox={inbox}
      groups={groupsOf(inbox.items)}
      onOpen={vi.fn(async () => undefined)}
    />,
  );

describe("NotificationsBody", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the row skeleton while the inbox loads with no items", () => {
    renderBody(inboxWith({ status: "loading", items: [], unreadCount: 0, total: 0 }));
    act(() => {
      vi.advanceTimersByTime(SKELETON_DELAY_MS);
    });

    expect(screen.getByTestId("notifications-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.getAllByTestId("notification-row-skeleton")).toHaveLength(3);
  });

  it("removes the skeleton as soon as the inbox has items", () => {
    const loading = inboxWith({ status: "loading", items: [], unreadCount: 0, total: 0 });
    const { rerender } = renderBody(loading);
    act(() => {
      vi.advanceTimersByTime(SKELETON_DELAY_MS);
    });
    expect(screen.getByTestId("notifications-skeleton")).toBeInTheDocument();

    rerender(
      <NotificationsBody
        layout="desktop"
        inbox={inboxWith()}
        groups={groupsOf(inboxWith().items)}
        onOpen={vi.fn(async () => undefined)}
      />,
    );

    expect(screen.queryByTestId("notifications-skeleton")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("notification-card")).toHaveLength(2);
  });

  it("never shows the skeleton for an inbox that loads within the delay", () => {
    const loading = inboxWith({ status: "loading", items: [], unreadCount: 0, total: 0 });
    const { rerender } = renderBody(loading);

    rerender(
      <NotificationsBody
        layout="desktop"
        inbox={inboxWith()}
        groups={groupsOf(inboxWith().items)}
        onOpen={vi.fn(async () => undefined)}
      />,
    );

    expect(screen.queryByTestId("notifications-skeleton")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("notification-card")).toHaveLength(2);
  });

  it("shows the notices once the inbox has items", () => {
    renderBody(inboxWith());

    expect(screen.getAllByTestId("notification-card")).toHaveLength(2);
    expect(screen.queryByTestId("notifications-skeleton")).not.toBeInTheDocument();
  });

  it("shows the empty state when the loaded inbox has no notices", () => {
    renderBody(inboxWith({ status: "ready", items: [], unreadCount: 0, total: 0 }));

    expect(screen.getByTestId("notifications-empty-state")).toHaveTextContent(
      "You are all caught up",
    );
  });

  it("shows the load error and retries through reload", () => {
    const inbox = inboxWith({ status: "error", errorKind: "load", items: [] });
    renderBody(inbox);

    expect(screen.getByTestId("notifications-error-state")).toBeInTheDocument();
    expect(screen.queryByTestId("notifications-skeleton")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("notifications-retry"));

    expect(inbox.reload).toHaveBeenCalledTimes(1);
  });

  it("shows the skeleton again when a filter change clears the items", () => {
    const { rerender } = renderBody(inboxWith());

    rerender(
      <NotificationsBody
        layout="desktop"
        inbox={inboxWith({ status: "loading", items: [], unreadCount: 0, total: 0 })}
        groups={[]}
        onOpen={vi.fn(async () => undefined)}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(SKELETON_DELAY_MS);
    });

    expect(screen.getByTestId("notifications-skeleton")).toBeInTheDocument();
  });
});
