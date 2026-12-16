// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarIdSchema } from "@offgrid/contracts";
import { render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import type {
  CalendarViewDay,
  CalendarViewEvent,
} from "../../../../calendar-views/use-calendar-view.js";
import { DESKTOP_WEEK_SIZE } from "./constants.js";
import { weekColumnStyle } from "./styles.js";
import { WeekGrid } from "./week-grid.js";

const WEEK = [
  "2025-10-20",
  "2025-10-21",
  "2025-10-22",
  "2025-10-23",
  "2025-10-24",
  "2025-10-25",
  "2025-10-26",
];

const event = (
  id: string,
  overrides: Partial<Omit<CalendarViewEvent, "id">> = {},
): CalendarViewEvent => ({
  id: id as CalendarViewEvent["id"],
  calendarId: calendarIdSchema.parse("9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f"),
  calendarName: "Studio",
  calendarColor: "teal",
  readOnly: false,
  title: "Studio session",
  location: null,
  description: null,
  isAllDay: false,
  startsAt: "2025-10-23T10:00:00Z",
  endsAt: "2025-10-23T11:00:00Z",
  startDate: null,
  endDate: null,
  ...overrides,
});

const weekWith = (events: Record<string, CalendarViewEvent[]>): CalendarViewDay[] =>
  WEEK.map((date) => ({ date, events: events[date] ?? [] }));

const NOON_WED = new Date("2025-10-23T12:00:00Z");

describe("WeekGrid", () => {
  it("shows seven day columns from Monday to Sunday", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getAllByTestId("week-day-column")).toHaveLength(7);
    expect(screen.getByText("M")).toBeInTheDocument();
  });

  it("places an event in its day column at its time", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={new Date("2025-10-20T09:00:00Z")}
      />,
    );

    const block = screen.getByTestId("week-event-a");
    expect(block).toHaveStyle({ top: "600px" });
    expect(block).toHaveTextContent("Studio session");
    expect(
      within(screen.getAllByTestId("week-day-column")[3] ?? document.body).getByTestId(
        "week-event-a",
      ),
    ).toBeInTheDocument();
  });

  it("shows the now line only in the column of today", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getAllByTestId("week-now")).toHaveLength(1);
  });

  it("shows the GMT offset of the zone for the week", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="America/Los_Angeles"
        now={NOON_WED}
      />,
    );

    expect(screen.getByText("GMT-7")).toBeInTheDocument();
  });

  it("shows an all-day event as a bar", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-23": [
            event("trip", {
              title: "Cabin Trip",
              isAllDay: true,
              startDate: "2025-10-23",
              endDate: "2025-10-25",
            }),
          ],
        })}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getByText("Cabin Trip")).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 30_000);

  it("shows a multi-day timed event in every day column it spans and in no other", () => {
    const conference = event("conf", {
      title: "Conference",
      startsAt: "2025-10-21T09:00:00Z",
      endsAt: "2025-10-23T17:00:00Z",
    });
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-21": [conference],
          "2025-10-22": [conference],
          "2025-10-23": [conference],
        })}
        selectedDate="2025-10-22"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    const columns = screen.getAllByTestId("week-day-column");
    expect(columns).toHaveLength(7);
    const columnAt = (index: number): HTMLElement => {
      const column = columns[index];
      if (column === undefined) {
        throw new Error(`week day column ${index} is missing`);
      }
      return column;
    };
    expect(within(columnAt(1)).getByTestId("week-event-conf")).toBeInTheDocument();
    expect(within(columnAt(2)).getByTestId("week-event-conf")).toBeInTheDocument();
    expect(within(columnAt(3)).getByTestId("week-event-conf")).toBeInTheDocument();
    expect(columnAt(0).querySelector('[data-testid="week-event-conf"]')).toBeNull();
    expect(columnAt(4).querySelector('[data-testid="week-event-conf"]')).toBeNull();
  });

  it("shows a multi-day all-day event once as one bar", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-21": [
            event("trip", {
              title: "Cabin Trip",
              isAllDay: true,
              startDate: "2025-10-21",
              endDate: "2025-10-23",
            }),
          ],
          "2025-10-22": [
            event("trip", {
              title: "Cabin Trip",
              isAllDay: true,
              startDate: "2025-10-21",
              endDate: "2025-10-23",
            }),
          ],
          "2025-10-23": [
            event("trip", {
              title: "Cabin Trip",
              isAllDay: true,
              startDate: "2025-10-21",
              endDate: "2025-10-23",
            }),
          ],
        })}
        selectedDate="2025-10-22"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getAllByText("Cabin Trip")).toHaveLength(1);
  });

  it("uses the desktop hour height for the block position and length", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByTestId("week-event-a")).toHaveStyle({ top: "680px", height: "68px" });
  });
  it("shows the bold title, the time range and the location chip on a desktop event card", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-23": [
            event("studio", {
              title: "Studio session",
              startsAt: "2025-10-23T10:00:00Z",
              endsAt: "2025-10-23T11:15:00Z",
              location: "Hayes Valley",
            }),
          ],
        })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    const card = screen.getByTestId("week-event-studio");
    expect(within(card).getByText("Studio session")).toBeInTheDocument();
    expect(within(card).getByText("10:00 \u2013 11:15")).toBeInTheDocument();
    expect(within(card).getByTestId("week-event-location")).toHaveTextContent("Hayes Valley");
  });

  it("hides the location chip on a desktop event card when the event has no location", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("plain", { location: null })] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    const card = screen.getByTestId("week-event-plain");
    expect(within(card).getByText("10:00 \u2013 11:00")).toBeInTheDocument();
    expect(within(card).queryByTestId("week-event-location")).toBeNull();
  });

  it("keeps the phone event card to the title and start time, without a location chip", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-23": [event("phone", { location: "Hayes Valley" })],
        })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    const card = screen.getByTestId("week-event-phone");
    expect(within(card).queryByTestId("week-event-location")).toBeNull();
    expect(within(card).queryByText("10:00 \u2013 11:00")).toBeNull();
    expect(within(card).getByText("Studio session")).toBeInTheDocument();
    expect(within(card).getByText("10:00 AM")).toBeInTheDocument();
  });

  it("shows the title and the full time range of a 30-minute desktop event inside its card", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-23": [
            event("short", {
              title: "Standup",
              startsAt: "2025-10-23T09:00:00Z",
              endsAt: "2025-10-23T09:30:00Z",
            }),
          ],
        })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    const card = screen.getByTestId("week-event-short");
    expect(card).toHaveStyle({ height: "34px" });
    const title = within(card).getByText("Standup");
    const range = within(card).getByText("09:00 \u2013 09:30");
    expect(title.parentElement).toBe(card);
    expect(range.parentElement).toBe(card);
    expect(within(card).queryByTestId("week-event-location")).toBeNull();
  });
});

describe("WeekGrid desktop day row", () => {
  it("shows the weekday abbreviation and day number for each of the seven desktop columns", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByText("WED")).toBeInTheDocument();
    expect(screen.getByText("MON")).toBeInTheDocument();
    expect(screen.getByText("SUN")).toBeInTheDocument();
    expect(screen.getByText("23")).toBeInTheDocument();
    expect(screen.getAllByTestId("week-day-column")).toHaveLength(7);
  });

  it("keeps the phone day row as single-letter weekday labels", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getByText("W")).toBeInTheDocument();
    expect(screen.getByText("23")).toBeInTheDocument();
  });

  it("has no axe violations with the desktop day row", async () => {
    const { container } = render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a", { location: "Hayes Valley" })] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 30_000);
});

describe("WeekGrid now line", () => {
  it("shows the current time on a badge at the end of the now line on desktop", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByTestId("week-now-time")).toHaveTextContent("12:00 PM");
  });

  it("does not show the now-line time badge on the phone week", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getAllByTestId("week-now")).toHaveLength(1);
    expect(screen.queryByTestId("week-now-time")).toBeNull();
  });
});

describe("WeekGrid desktop now line across the week", () => {
  it("draws the now-line once across the grid, not inside a day column", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    const nowLines = screen.getAllByTestId("week-now");
    expect(nowLines).toHaveLength(1);
    screen.getAllByTestId("week-day-column").forEach((column) => {
      expect(within(column).queryByTestId("week-now")).toBeNull();
    });
  });

  it("does not draw the now-line when today is outside the shown week", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-30"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.queryByTestId("week-now")).toBeNull();
  });

  it("tints only today's desktop column from the accent token", () => {
    expect(weekColumnStyle("detailed", true).background).toContain("var(--og-color-accent)");
    expect(weekColumnStyle("detailed", false).background).toBeUndefined();
  });
});

describe("WeekGrid desktop scroll layout", () => {
  it("keeps the day headers and all-day bars outside the scrolling hour body", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-23": [
            event("trip", {
              title: "Cabin Trip",
              isAllDay: true,
              startDate: "2025-10-23",
              endDate: "2025-10-23",
            }),
          ],
        })}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    const body = screen.getByTestId("week-grid-body");
    expect(within(body).queryByText("Cabin Trip")).toBeNull();
    expect(within(body).queryByTestId("week-day-headers")).toBeNull();
    expect(within(body).getByText("09:00")).toBeInTheDocument();
    expect(screen.getByTestId("week-grid")).toContainElement(screen.getByText("Cabin Trip"));
  });

  it("makes the desktop hour body the focusable scroll region", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByTestId("week-grid-body")).toHaveAttribute("tabindex", "0");
  });

  it("keeps the phone grid as one scroll box that holds the day headers and the hours", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    const grid = screen.getByTestId("week-grid");
    expect(within(grid).getByTestId("week-day-headers")).toBeInTheDocument();
    expect(screen.queryByTestId("week-grid-body")).toBeNull();
    expect(grid).not.toHaveAttribute("tabindex");
  });
});

describe("WeekGrid 24-hour grid", () => {
  it("renders a row for every hour from 00:00 to 23:00 whatever the events are", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    const labels = screen.getAllByText(/^\d{2}:00$/);
    expect(labels).toHaveLength(24);
    expect(labels[0]).toHaveTextContent("00:00");
    expect(labels[23]).toHaveTextContent("23:00");
  });

  it("places the 10:00 event 600 phone pixels below midnight", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
      />,
    );

    expect(screen.getByTestId("week-event-a")).toHaveStyle({ top: "600px" });
  });

  it("draws the now line from midnight at its clock time", () => {
    render(
      <WeekGrid
        days={weekWith({})}
        selectedDate="2025-10-23"
        todayDate="2025-10-23"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByTestId("week-now")).toHaveStyle({ top: "816px" });
  });

  it("opens the desktop body scrolled to 08:00 minus the margin when no event is earlier", () => {
    render(
      <WeekGrid
        days={weekWith({ "2025-10-23": [event("a")] })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByTestId("week-grid-body").scrollTop).toBeCloseTo(516.8);
  });

  it("opens the desktop body at an event that starts before 08:00", () => {
    render(
      <WeekGrid
        days={weekWith({
          "2025-10-23": [
            event("early", {
              startsAt: "2025-10-23T05:30:00Z",
              endsAt: "2025-10-23T06:00:00Z",
            }),
          ],
        })}
        selectedDate="2025-10-23"
        todayDate="2025-10-20"
        timeZone="UTC"
        now={NOON_WED}
        size={DESKTOP_WEEK_SIZE}
      />,
    );

    expect(screen.getByTestId("week-grid-body").scrollTop).toBeCloseTo(346.8);
  });
});
