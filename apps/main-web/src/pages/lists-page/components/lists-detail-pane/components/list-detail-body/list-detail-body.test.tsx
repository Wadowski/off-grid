// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ListEventSectionProps } from "../../../list-event-section/types.js";
import type { ListLinksSectionProps } from "../../../list-links-section/types.js";
import { ListDetailBody } from "./list-detail-body.js";

const screenState = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));

vi.mock("react-router-dom", () => ({ useOutletContext: () => undefined }));
vi.mock("../../../../../../lists/items/use-list-detail-screen.js", () => ({
  useListDetailScreen: () => screenState.value,
}));
vi.mock("../../../../../../lists/links/use-list-links.js", () => ({
  useListLinks: () => ({ familyId: null }),
}));
vi.mock("../../../list-links-section/list-links-section.js", () => ({
  ListLinksSection: (props: ListLinksSectionProps) => (
    <div data-testid="list-links-section" data-can-edit={props.canEdit} />
  ),
}));
vi.mock("../../../list-event-section/list-event-section.js", () => ({
  ListEventSection: (props: ListEventSectionProps) => (
    <div data-testid="list-event-section" data-creating={props.creation.isCreating} />
  ),
}));

const buildScreen = (listType: string, canCreateEvent: boolean) => ({
  detail: {
    resource: {
      status: "ready",
      list: { id: "l1", title: "Groceries", listType, ownerFamilyId: null },
    },
  },
  items: { state: { status: "ready", items: [], notice: "none" } },
  actions: { add: vi.fn() },
  assignees: [],
  readOnly: !canCreateEvent,
  canCreateEvent,
  groups: { open: [], done: [] },
  isLoading: false,
  isFailed: false,
  isReady: true,
  retryAll: vi.fn(),
});

describe("ListDetailBody", () => {
  afterEach(() => {
    cleanup();
  });

  it("starts the event form from the header button of a shopping list", () => {
    screenState.value = buildScreen("shopping", true);
    render(<ListDetailBody listId="l1" />);

    fireEvent.click(screen.getByTestId("list-create-event"));

    expect(screen.getByTestId("list-event-section")).toHaveAttribute("data-creating", "true");
  });

  it("offers no calendar event on a general list", () => {
    screenState.value = buildScreen("general", true);
    render(<ListDetailBody listId="l1" />);

    expect(screen.queryByTestId("list-create-event")).toBeNull();
    expect(screen.queryByTestId("list-event-section")).toBeNull();
  });

  it("shows no header button without confirmed edit access", () => {
    screenState.value = buildScreen("shopping", false);
    render(<ListDetailBody listId="l1" />);

    expect(screen.queryByTestId("list-create-event")).toBeNull();
    expect(screen.getByTestId("list-event-section")).toBeInTheDocument();
  });

  it("shows the linked items on every list, editable only with edit access", () => {
    screenState.value = buildScreen("general", true);
    render(<ListDetailBody listId="l1" />);

    expect(screen.getByTestId("list-links-section")).toHaveAttribute("data-can-edit", "true");
    cleanup();

    screenState.value = buildScreen("shopping", false);
    render(<ListDetailBody listId="l1" />);

    expect(screen.getByTestId("list-links-section")).toHaveAttribute("data-can-edit", "false");
  });
});
