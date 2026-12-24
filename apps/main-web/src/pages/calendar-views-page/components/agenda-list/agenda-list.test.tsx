// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarIdSchema } from "@offgrid/contracts";
import { render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import type { CalendarViewEvent } from "../../../../calendar-views/use-calendar-view.js";
import { AgendaList } from "./agenda-list.js";

const event = (
  overrides: Partial<Omit<CalendarViewEvent, "id">> & { readonly id: string },
): CalendarViewEvent => ({
  calendarId: calendarIdSchema.parse("9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f"),
  calendarName: "Studio",
  calendarColor: "teal",
  readOnly: false,
  title: "Event",
  location: null,
  description: null,
  isAllDay: false,
  startsAt: "2025-10-23T08:30:00Z",
  endsAt: "2025-10-23T09:15:00Z",
  startDate: null,
  endDate: null,
  ...overrides,
  id: overrides.id as CalendarViewEvent["id"],
});

describe("AgendaList", () => {
  it("shows the empty state when no day has events", () => {
    render(<AgendaList days={[]} todayDate="2025-10-23" timeZone="UTC" />);

    const emptyState = screen.getByTestId("agenda-empty");
    expect(emptyState).toHaveAttribute("role", "status");
    expect(within(emptyState).getByText("No upcoming events")).toBeInTheDocument();
    expect(within(emptyState).getByText("Use New Event to add one.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("groups the coming days under their own heading and skips days without events", () => {
    render(
      <AgendaList
        days={[
          { date: "2025-10-23", events: [event({ id: "a", title: "Dropoff" })] },
          { date: "2025-10-24", events: [event({ id: "b", title: "Call" })] },
          { date: "2025-10-25", events: [] },
          { date: "2025-10-26", events: [event({ id: "c", title: "Picnic" })] },
        ]}
        todayDate="2025-10-23"
        timeZone="UTC"
      />,
    );

    expect(screen.getByRole("heading", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tomorrow" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sunday, October 26" })).toBeInTheDocument();
    expect(screen.queryByTestId("agenda-day-2025-10-25")).not.toBeInTheDocument();
    expect(
      within(screen.getByTestId("agenda-day-2025-10-24")).getByText("Call"),
    ).toBeInTheDocument();
  });

  it("shows no empty state when the day has events", () => {
    render(
      <AgendaList
        days={[{ date: "2025-10-23", events: [event({ id: "a", title: "Dropoff" })] }]}
        todayDate="2025-10-23"
        timeZone="UTC"
      />,
    );

    expect(screen.queryByTestId("agenda-empty")).not.toBeInTheDocument();
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("lists all-day events first and then timed events in time order", () => {
    render(
      <AgendaList
        days={[
          {
            date: "2025-10-23",
            events: [
              event({
                id: "late",
                title: "Late",
                startsAt: "2025-10-23T13:00:00Z",
                endsAt: "2025-10-23T14:00:00Z",
              }),
              event({
                id: "allday",
                title: "Trip",
                isAllDay: true,
                startsAt: "2025-10-23T00:00:00Z",
                endsAt: "2025-10-24T00:00:00Z",
              }),
              event({
                id: "early",
                title: "Early",
                startsAt: "2025-10-23T08:30:00Z",
                endsAt: "2025-10-23T09:15:00Z",
              }),
            ],
          },
        ]}
        todayDate="2025-10-23"
        timeZone="UTC"
      />,
    );

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((item) => item.getAttribute("data-testid"))).toEqual([
      "agenda-event-allday",
      "agenda-event-early",
      "agenda-event-late",
    ]);
    expect(screen.getByText("All day")).toBeInTheDocument();
  });

  it("shows the start time, the duration and the end time of a timed event", () => {
    render(
      <AgendaList
        days={[
          {
            date: "2025-10-23",
            events: [event({ id: "a", title: "Dropoff", location: "West Gate" })],
          },
        ]}
        todayDate="2025-10-23"
        timeZone="UTC"
      />,
    );

    const card = screen.getByTestId("agenda-event-a");
    expect(within(card).getByText("08:30")).toBeInTheDocument();
    expect(within(card).getByText("AM")).toBeInTheDocument();
    expect(within(card).getByText("45m")).toBeInTheDocument();
    expect(within(card).getByText("West Gate")).toBeInTheDocument();
    expect(within(card).getByText("09:15 AM End")).toBeInTheDocument();
  });

  it("shows the time in the caller's zone", () => {
    render(
      <AgendaList
        days={[{ date: "2025-10-23", events: [event({ id: "a", title: "Dropoff" })] }]}
        todayDate="2025-10-23"
        timeZone="Europe/Warsaw"
      />,
    );

    expect(within(screen.getByTestId("agenda-event-a")).getByText("10:30")).toBeInTheDocument();
  });

  it("has no axe violations when no day has events", async () => {
    const { container } = render(<AgendaList days={[]} todayDate="2025-10-23" timeZone="UTC" />);

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 30_000);

  it("has no axe violations", async () => {
    const { container } = render(
      <AgendaList
        days={[
          {
            date: "2025-10-23",
            events: [event({ id: "a", title: "Dropoff", location: "West Gate" })],
          },
        ]}
        todayDate="2025-10-23"
        timeZone="UTC"
      />,
    );

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 30_000);
});
