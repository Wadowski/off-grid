// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildListItem } from "../../../../lists/items/test/list-item-fixtures.js";
import type { ListEventSectionProps } from "../list-event-section/types.js";
import type { ListLinksSectionProps } from "../list-links-section/types.js";
import { ListsMobileDetail } from "./lists-mobile-detail.js";

const screenState = vi.hoisted(() => ({
  value: {} as Record<string, unknown>,
}));

const linksState = vi.hoisted(() => {
  const initial: Record<string, unknown> = { status: "ready", items: [], familyId: null };
  return { initial, value: initial };
});

vi.mock("../../../../lists/items/use-list-detail-screen.js", () => ({
  useListDetailScreen: () => screenState.value,
}));

vi.mock("../../../../lists/links/use-list-links.js", () => ({
  useListLinks: () => linksState.value,
}));

vi.mock("../list-links-section/list-links-section.js", () => ({
  ListLinksSection: (props: ListLinksSectionProps) => (
    <div
      data-testid="list-links-section"
      data-variant={props.variant}
      data-can-edit={props.canEdit}
    />
  ),
}));

vi.mock("../list-event-section/list-event-section.js", () => ({
  ListEventSection: (props: ListEventSectionProps) => (
    <div
      data-testid="list-event-section"
      data-can-create={props.canCreate}
      data-compact={props.compact}
    />
  ),
}));

const shoppingDetail = (listType: string) => ({
  resource: {
    status: "ready",
    list: { id: "l1", title: "Groceries", mentions: [], listType, ownerFamilyId: null },
  },
});

const buildScreen = (overrides: Record<string, unknown> = {}) => {
  const items = [buildListItem({ id: "i1" as never, text: "Milk", checked: false })];
  return {
    detail: shoppingDetail("shopping"),
    items: {
      state: { status: "ready", items, notice: "none" },
      dismissNotice: vi.fn(),
      reload: vi.fn(),
    },
    actions: {
      setChecked: vi.fn(),
      setStatus: vi.fn(),
      setAssignee: vi.fn(),
      setText: vi.fn(),
      trash: vi.fn(),
      add: vi.fn(),
    },
    assignees: [],
    readOnly: false,
    canCreateEvent: true,
    groups: { open: items, done: [] },
    isLoading: false,
    isFailed: false,
    isReady: true,
    retryAll: vi.fn(),
    ...overrides,
  };
};

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={["/lists/shopping/l1"]}>
      <Routes>
        <Route
          path="/lists/:view/:listId"
          element={<ListsMobileDetail listId="l1" view="shopping" />}
        />
      </Routes>
    </MemoryRouter>,
  );

describe("ListsMobileDetail", () => {
  afterEach(() => {
    cleanup();
    linksState.value = linksState.initial;
  });

  it("shows the list title, the back link to its view and the open items", () => {
    screenState.value = buildScreen();

    renderAt();

    expect(screen.getByTestId("lists-mobile-detail")).toHaveTextContent("Groceries");
    expect(screen.getByTestId("lists-mobile-back")).toHaveAttribute("href", "/lists/shopping");
    expect(screen.getByTestId("mobile-item-rows")).toHaveTextContent("Milk");
    expect(screen.getByTestId("list-item-add-field")).toBeVisible();
  });

  it("shows a loading skeleton while the items load", () => {
    screenState.value = buildScreen({ isLoading: true, isReady: false });

    renderAt();

    expect(screen.getByTestId("list-items-skeleton")).toBeVisible();
  });

  it("shows the error with a retry when the items fail", () => {
    screenState.value = buildScreen({ isFailed: true, isReady: false });

    renderAt();

    expect(screen.getByTestId("list-items-error")).toHaveTextContent("Could not load the items");
  });

  it("shows the empty hint when the list has no items", () => {
    const empty = buildScreen();
    empty.items.state.items = [];
    empty.groups = { open: [], done: [] };
    screenState.value = empty;

    renderAt();

    expect(screen.getByTestId("list-items-empty")).toHaveTextContent("No items yet");
    expect(screen.getByTestId("list-items-empty")).toHaveTextContent("Add the first item below.");
  });

  it("hides the add field and the item actions for a read-only list", () => {
    screenState.value = buildScreen({ readOnly: true });

    renderAt();

    expect(screen.queryByTestId("list-item-add-field")).toBeNull();
    expect(screen.queryByTestId("list-item-actions")).toBeNull();
  });

  it("shows the done items only after the done tab is chosen", () => {
    const done = buildListItem({
      id: "i2" as never,
      text: "Bread",
      status: "bought",
      checked: true,
    });
    screenState.value = buildScreen({ groups: { open: [], done: [done] } });

    renderAt();
    expect(screen.queryByText("Bread")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Bought/ }));

    expect(screen.getByTestId("mobile-item-rows")).toHaveTextContent("Bread");
  });

  it("assigns the item when a person is chosen in the assignee sheet", () => {
    const originalShowModal = HTMLDialogElement.prototype.showModal;
    const originalClose = HTMLDialogElement.prototype.close;
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
    try {
      const setAssignee = vi.fn();
      const assignees = [{ value: "u2", label: "Ben Kowalski" }];
      const base = buildScreen({ assignees });
      base.actions.setAssignee = setAssignee;
      screenState.value = base;

      renderAt();
      fireEvent.click(screen.getByTestId("list-item-assignee"));
      fireEvent.click(screen.getByTestId("mobile-assignee-option-u2"));

      expect(setAssignee).toHaveBeenCalledWith(expect.objectContaining({ id: "i1" }), "u2");
      expect(screen.queryByTestId("mobile-assignee-sheet")).toBeNull();
    } finally {
      HTMLDialogElement.prototype.showModal = originalShowModal;
      HTMLDialogElement.prototype.close = originalClose;
    }
  });

  it("marks the item bought from its actions", () => {
    const originalShowModal = HTMLDialogElement.prototype.showModal;
    const originalClose = HTMLDialogElement.prototype.close;
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
    try {
      const base = buildScreen();
      screenState.value = base;

      renderAt();
      fireEvent.click(screen.getByTestId("list-item-actions"));
      fireEvent.click(screen.getByTestId("mobile-status-option-bought"));

      expect(base.actions.setStatus).toHaveBeenCalledWith(
        expect.objectContaining({ id: "i1" }),
        "bought",
      );
    } finally {
      HTMLDialogElement.prototype.showModal = originalShowModal;
      HTMLDialogElement.prototype.close = originalClose;
    }
  });

  it("shows the assignee initial once the item has an assignee", () => {
    const assignees = [{ value: "u2", label: "Ben Kowalski" }];
    const items = [buildListItem({ id: "i1" as never, text: "Milk", assigneeUserId: "u2" })];
    screenState.value = buildScreen({ assignees, groups: { open: items, done: [] } });

    renderAt();

    expect(screen.getByTestId("list-item-assignee")).toHaveTextContent("BK");
  });

  it("shows the event card with its button on a shopping list", () => {
    screenState.value = buildScreen();

    renderAt();

    const card = screen.getByTestId("list-event-section");
    expect(card).toHaveAttribute("data-compact", "true");
    expect(card).toHaveAttribute("data-can-create", "true");
  });

  it("shows no event card on a general list", () => {
    screenState.value = buildScreen({ detail: shoppingDetail("general") });

    renderAt();

    expect(screen.queryByTestId("list-event-section")).toBeNull();
  });

  it("lets nobody create from the card without confirmed edit access", () => {
    screenState.value = buildScreen({ canCreateEvent: false });

    renderAt();

    expect(screen.getByTestId("list-event-section")).toHaveAttribute("data-can-create", "false");
  });

  it("shows the linked items instead of the items and the add field on the Links tab", () => {
    screenState.value = buildScreen();

    renderAt();
    expect(screen.queryByTestId("list-links-section")).toBeNull();

    fireEvent.click(screen.getByTestId("segmented-option-links"));

    const section = screen.getByTestId("list-links-section");
    expect(section).toHaveAttribute("data-variant", "compact");
    expect(section).toHaveAttribute("data-can-edit", "true");
    expect(screen.queryByTestId("mobile-item-rows")).toBeNull();
    expect(screen.queryByTestId("list-item-add-field")).toBeNull();
    expect(screen.queryByTestId("list-event-section")).toBeNull();
  });

  it("offers the Links tab on a list without items and counts the links", () => {
    const empty = buildScreen();
    empty.items.state.items = [];
    empty.groups = { open: [], done: [] };
    screenState.value = empty;
    linksState.value = { status: "ready", items: [{}, {}], familyId: null };

    renderAt();

    expect(screen.getByTestId("segmented-option-links")).toHaveTextContent("Links · 2");
    expect(screen.getByTestId("list-items-empty")).toBeVisible();
    linksState.value = { status: "loading", items: [], familyId: null };
    cleanup();
    renderAt();

    expect(screen.getByTestId("segmented-option-links")).toHaveTextContent(/^Links$/);
  });

  it("has no accessibility violations", async () => {
    screenState.value = buildScreen();

    const { container } = renderAt();

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
