// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { webRelationsClient } from "../../../../api/web-api-client.js";
import { useListLinks } from "../../../../lists/links/use-list-links.js";
import type { ListEventCreation } from "../../../../lists/types.js";
import { ListEventSection } from "./list-event-section.js";
import type { ListEventSectionProps } from "./types.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webRelationsClient: { listCrossEntityLinks: vi.fn() },
}));

vi.mock("../list-event-dialog/list-event-dialog.js", () => ({
  ListEventDialog: () => <div data-testid="list-event-dialog" />,
}));

const link = (type: string, title: string) => ({
  id: `link-${type}`,
  canRemove: true,
  title,
  end: { type, id: `${type}-1`, title },
});

const creation = (overrides: Partial<ListEventCreation> = {}): ListEventCreation => ({
  isCreating: false,
  isPreparing: false,
  calendarProblem: null,
  start: vi.fn(),
  stop: vi.fn(),
  reportCalendarProblem: vi.fn(),
  setIsPreparing: vi.fn(),
  ...overrides,
});

const Location = () => <div data-testid="location">{useLocation().pathname}</div>;

const SectionWithLinks = (props: Omit<ListEventSectionProps, "links">) => (
  <ListEventSection {...props} links={useListLinks(props.listId, null, "view")} />
);

const renderSection = (
  links: readonly ReturnType<typeof link>[] | Error | undefined,
  overrides: Partial<ListEventSectionProps> = {},
) => {
  const list = vi.mocked(webRelationsClient.listCrossEntityLinks);
  if (links instanceof Error) {
    list.mockRejectedValue(links);
  } else if (links !== undefined) {
    list.mockResolvedValue(links as never);
  }
  return render(
    <MemoryRouter initialEntries={["/lists/shopping/l1"]}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <SectionWithLinks
                listId="l1"
                listTitle="Groceries"
                canCreate
                compact={false}
                creation={creation()}
                {...overrides}
              />
              <Location />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
};

describe("ListEventSection", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows a skeleton while the links load", () => {
    renderSection([]);

    expect(screen.getByTestId("entity-link-list-skeleton")).toBeInTheDocument();
  });

  it("explains the shopping trip when no event is linked", async () => {
    renderSection([]);

    expect(await screen.findByText("Plan a shopping trip")).toBeInTheDocument();
  });

  it("starts the event form from the desktop bar", () => {
    const start = vi.fn();
    renderSection([], { creation: creation({ start }) });

    fireEvent.click(screen.getByTestId("list-create-event"));

    expect(start).toHaveBeenCalled();
  });

  it("lists only events, opens one and offers no way to remove it", async () => {
    renderSection([
      link("calendar-event", "Weekly shop"),
      link("note", "Recipe"),
      link("file", "Receipt.pdf"),
    ]);

    const row = await screen.findByRole("button", { name: "Weekly shop, Event" });
    expect(screen.queryByText("Recipe")).toBeNull();
    expect(screen.queryByText("Receipt.pdf")).toBeNull();
    expect(screen.queryByTestId("entity-link-menu-trigger")).toBeNull();

    fireEvent.click(row);

    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/event/calendar-event-1");
  });

  it("offers to try again when the links cannot load", async () => {
    renderSection(new Error("down"));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not load the linked events.",
    );
    fireEvent.click(screen.getByTestId("async-resource-retry"));

    expect(webRelationsClient.listCrossEntityLinks).toHaveBeenCalledTimes(2);
  });

  it("says so when the calendars could not load", async () => {
    renderSection([], { creation: creation({ calendarProblem: "load-failed" }) });

    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load your calendars.");
  });

  it("says so when there is no calendar for the list", async () => {
    renderSection([], { creation: creation({ calendarProblem: "none-offered" }) });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "There is no calendar you can add this event to.",
    );
  });

  it("offers the create button on a phone, with and without events", async () => {
    const start = vi.fn();
    renderSection([], { compact: true, creation: creation({ start }) });
    await screen.findByTestId("list-create-event");
    fireEvent.click(screen.getByTestId("list-create-event"));
    expect(start).toHaveBeenCalled();
    expect(screen.queryByText("Plan a shopping trip")).toBeNull();
    cleanup();

    renderSection([link("calendar-event", "Weekly shop")], { compact: true });

    expect(await screen.findByText("Weekly shop")).toBeInTheDocument();
    expect(screen.getByTestId("list-create-event")).toBeInTheDocument();
  });

  it("shows a view-only person the linked event and no create button", async () => {
    renderSection([link("calendar-event", "Weekly shop")], {
      canCreate: false,
      compact: true,
    });

    expect(await screen.findByText("Weekly shop")).toBeInTheDocument();
    expect(screen.queryByTestId("list-create-event")).toBeNull();
  });

  it("shows a view-only person nothing when no event is linked", async () => {
    let resolveLinks: (links: never) => void = () => undefined;
    vi.mocked(webRelationsClient.listCrossEntityLinks).mockReturnValue(
      new Promise((resolve) => {
        resolveLinks = resolve;
      }),
    );
    renderSection(undefined, { canCreate: false });

    await act(async () => resolveLinks([] as never));

    expect(screen.queryByTestId("list-event-section")).toBeNull();
  });

  it("offers a view-only person a retry when the links cannot load", async () => {
    renderSection(new Error("down"), { canCreate: false, compact: true });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not load the linked events.",
    );
    expect(screen.getByTestId("async-resource-retry")).toBeInTheDocument();
    expect(screen.queryByTestId("list-create-event")).toBeNull();
  });

  it("opens no form for someone who may not create", () => {
    renderSection([], { canCreate: false, creation: creation({ isCreating: true }) });

    expect(screen.queryByTestId("list-event-dialog")).toBeNull();
  });

  it("opens the form while creating", () => {
    renderSection([], { creation: creation({ isCreating: true }) });

    expect(screen.getByTestId("list-event-dialog")).toBeInTheDocument();
  });

  it("has no accessibility violations with a linked event", async () => {
    const { container } = renderSection([link("calendar-event", "Weekly shop")], {
      compact: true,
    });
    await screen.findByText("Weekly shop");

    expect((await axe.run(container)).violations).toEqual([]);
  });
});
