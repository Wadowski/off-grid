// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationsInboxContext } from "../../../../notifications/inbox-context/notifications-inbox-context.js";
import type { NotificationsInbox } from "../../../../notifications/inbox-store/types.js";
import { AppHeader } from "./app-header.js";

const inbox: NotificationsInbox = {
  items: [],
  filters: { unread: false },
  nextCursor: null,
  unreadCount: 0,
  total: 0,
  status: "ready",
  errorKind: undefined,
  sharedNotesSignal: 0,
  setFilters: vi.fn(),
  reload: vi.fn(async () => undefined),
  loadMore: vi.fn(async () => undefined),
  markRead: vi.fn(async () => undefined),
  markAllRead: vi.fn(async () => undefined),
};

const renderHeader = () =>
  render(
    <NotificationsInboxContext.Provider value={inbox}>
      <MemoryRouter>
        <AppHeader />
      </MemoryRouter>
    </NotificationsInboxContext.Provider>,
  );

const stubNarrow = (initiallyNarrow: boolean) => {
  let narrow = initiallyNarrow;
  let listeners: Array<() => void> = [];
  window.matchMedia = (query: string) =>
    ({
      get matches() {
        return narrow && query.includes("max-width");
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: () => void) => {
        listeners = [...listeners, listener];
      },
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList;
  return (nextNarrow: boolean) => {
    narrow = nextNarrow;
    act(() => listeners.forEach((listener) => listener()));
  };
};

describe("AppHeader notifications", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    cleanup();
  });

  it("opens the notifications modal from the bell on a narrow viewport", () => {
    stubNarrow(true);
    renderHeader();

    fireEvent.click(screen.getByTestId("header-bell"));

    expect(screen.getByTestId("header-bell")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("notifications-modal")).toBeInTheDocument();
  });

  it("closes the modal on Escape and returns the bell to collapsed", () => {
    stubNarrow(true);
    renderHeader();
    fireEvent.click(screen.getByTestId("header-bell"));

    const dialog = screen.getByTestId("notifications-modal") as HTMLDialogElement;
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent(dialog, new Event("close"));

    expect(screen.queryByTestId("notifications-modal")).toBeNull();
    expect(screen.getByTestId("header-bell")).toHaveAttribute("aria-expanded", "false");
  });

  it("does not show the modal on a wide viewport", () => {
    stubNarrow(false);
    renderHeader();

    fireEvent.click(screen.getByTestId("header-bell"));

    expect(screen.queryByTestId("notifications-modal")).toBeNull();
  });

  it("opens the popover from the bell on a wide viewport, not the modal", () => {
    stubNarrow(false);
    renderHeader();

    fireEvent.click(screen.getByTestId("header-bell"));

    expect(screen.getByTestId("header-bell")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("notifications-popover")).toBeInTheDocument();
    expect(screen.queryByTestId("notifications-modal")).toBeNull();
  });

  it("closes the popover on Escape and returns the bell to collapsed", () => {
    stubNarrow(false);
    renderHeader();
    fireEvent.click(screen.getByTestId("header-bell"));

    const dialog = screen.getByTestId("notifications-popover") as HTMLDialogElement;
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent(dialog, new Event("close"));

    expect(screen.queryByTestId("notifications-popover")).toBeNull();
    expect(screen.getByTestId("header-bell")).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the popover when the viewport turns narrow", () => {
    const setNarrow = stubNarrow(false);
    renderHeader();
    fireEvent.click(screen.getByTestId("header-bell"));

    setNarrow(true);

    expect(screen.queryByTestId("notifications-popover")).toBeNull();
    expect(screen.queryByTestId("notifications-modal")).toBeNull();
  });
});

describe("AppHeader search", () => {
  const originalMatchMedia = window.matchMedia;
  const originalShowModal = HTMLDialogElement.prototype.showModal;
  const originalClose = HTMLDialogElement.prototype.close;

  beforeEach(() => {
    stubNarrow(false);
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
    cleanup();
  });

  it("does not show the search dialog before it is opened", () => {
    renderHeader();

    expect(screen.queryByTestId("search-dialog")).toBeNull();
  });

  it("opens the search dialog from the header field", async () => {
    renderHeader();

    fireEvent.click(screen.getByTestId("header-search"));

    expect(await screen.findByTestId("search-dialog")).toBeInTheDocument();
  });

  it("opens the search dialog from the search icon", async () => {
    renderHeader();

    fireEvent.click(screen.getByTestId("header-search-icon"));

    expect(await screen.findByTestId("search-dialog")).toBeInTheDocument();
  });

  it("toggles the search dialog with Ctrl+K", async () => {
    renderHeader();

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(await screen.findByTestId("search-dialog")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    expect(screen.queryByTestId("search-dialog")).toBeNull();
  });

  it("closes the search dialog on Escape", async () => {
    renderHeader();
    fireEvent.click(screen.getByTestId("header-search"));
    const dialog = (await screen.findByTestId("search-dialog")) as HTMLDialogElement;

    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    fireEvent(dialog, new Event("close"));

    expect(screen.queryByTestId("search-dialog")).toBeNull();
  });

  it("keeps the header field and the search icon in the DOM for CSS to show one of them", () => {
    renderHeader();

    expect(screen.getByTestId("header-search")).toBeInTheDocument();
    expect(screen.getByTestId("header-search-icon")).toBeInTheDocument();
  });
});
