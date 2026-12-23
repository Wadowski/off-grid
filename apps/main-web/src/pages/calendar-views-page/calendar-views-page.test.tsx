// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema } from "@offgrid/contracts";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import type { Calendar } from "../../calendars/types.js";
import { jsonResponse } from "../../test-support/json-response.js";
import type { CalendarsState, ShellContext } from "../../types.js";
import { CalendarLayout } from "../../layouts/calendar-layout/calendar-layout.js";
import { CalendarViewsPage } from "./calendar-views-page.js";

const FAMILY_ID = "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f";
const STUDIO: Calendar = calendarSchema.parse({
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "Studio",
  color: "teal",
  familyId: null,
  isDefault: true,
  managedByModule: null,
});

vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({
    status: "signedIn",
    activeFamilyId: "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f",
    user: {
      id: "u1",
      email: "anna@example.test",
      displayName: "Anna Miller",
      instanceRole: "user",
    },
  }),
}));

const shellWith = (calendars: CalendarsState): ShellContext => ({
  families: [
    {
      id: FAMILY_ID,
      name: "The Miller Family",
      role: "admin",
      accent: "blue",
      purpose: "household",
    },
  ],
  listStatus: "ready",
  createStatus: "idle",
  submitFamily: vi.fn(async () => true),
  refreshFamilies: vi.fn(async () => undefined),
  calendars,
});

const readyCalendars = (list: Calendar[]): CalendarsState => ({
  calendars: list,
  listStatus: "ready",
  refreshCalendars: vi.fn(async () => undefined),
});

const viewBody = { view: "week", startDate: "2025-10-20", endDate: "2025-10-26", days: [] };

const stubApi = (viewStatus = 200) => {
  const fetchMock = vi.fn(async (url: string) => {
    if (url.includes("time-zone")) {
      return jsonResponse({ status: 200, body: { timeZone: "UTC", isSet: false } });
    }
    return viewStatus === 200
      ? jsonResponse({ status: 200, body: viewBody })
      : jsonResponse({ status: 500, body: { code: "INTERNAL", message: "boom" } });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

const LocationProbe = () => {
  const location = useLocation();
  return <p data-testid="location">{`${location.pathname}${location.search}`}</p>;
};

const renderPage = (path: string, view: "agenda" | "day" | "week" | "month") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <LocationProbe />
      <Routes>
        <Route element={<Outlet context={shellWith(readyCalendars([STUDIO]))} />}>
          <Route path="calendar" element={<CalendarLayout />}>
            <Route path="week" element={<CalendarViewsPage view={view} />} />
            <Route path="agenda" element={<CalendarViewsPage view={view} />} />
            <Route path="day" element={<CalendarViewsPage view={view} />} />
          </Route>
          <Route path="calendar/calendars" element={<p>Calendars list</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

const withPhoneFilter = (run: () => Promise<void>) => async () => {
  const original = window.matchMedia;
  window.matchMedia = (query: string) => ({
    ...original(query),
    matches: query.includes("max-width"),
  });
  try {
    await run();
  } finally {
    window.matchMedia = original;
  }
};

describe("CalendarViewsPage", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("shows the title and the period of the selected week without the family name", async () => {
    stubApi();

    renderPage("/calendar/week?date=2025-10-23", "week");

    expect(screen.queryByText("The Miller Family")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Calendar" })).toBeInTheDocument();
    expect(screen.getByText("Oct 20 - 26")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByTestId("calendar-week-skeleton")).not.toBeInTheDocument(),
    );
  });

  it("moves the week by one week from the next arrow and keeps the view", async () => {
    stubApi();
    renderPage("/calendar/week?date=2025-10-23", "week");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByText("Oct 27 - Nov 2")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/week?date=2025-10-30");
  });

  it("hides a calendar's events when the person unticks it in the calendar filter", async () => {
    const original = window.matchMedia;
    window.matchMedia = (query: string) => ({
      ...original(query),
      matches: query.includes("max-width"),
    });
    try {
      stubApi();
      renderPage("/calendar/week?date=2025-10-23", "week");

      fireEvent.click(screen.getByRole("button", { name: /^Calendar filter/ }));
      const filter = screen.getByRole("group", { name: "Calendar filter" });
      fireEvent.click(within(filter).getByRole("checkbox", { name: "Studio" }));

      expect(
        screen.getByRole("button", { name: "Calendar filter: No calendars" }),
      ).toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });

  it("shows the error text and retries the same view when it fails", async () => {
    const fetchMock = stubApi(500);
    renderPage("/calendar/week?date=2025-10-23", "week");

    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load this view.");
    const viewCalls = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => expect(fetchMock.mock.calls.length).toBeGreaterThan(viewCalls));
  });

  it("keeps the view tabs and the date navigator usable while the view loads", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => undefined)),
    );
    renderPage("/calendar/week?date=2025-10-23", "week");

    expect(await screen.findByTestId("calendar-week-skeleton")).toBeInTheDocument();
    expect(screen.getByTestId("calendar-week-skeleton")).toContainElement(
      screen.getByText(/Loading/),
    );
    expect(screen.getByRole("group", { name: "Calendar view" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/week?date=2025-10-30");
    expect(screen.getByTestId("calendar-week-skeleton")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Agenda" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/agenda?date=2025-10-30");
  });

  it("switches to another view from the view tabs and keeps the date", () => {
    stubApi();
    renderPage("/calendar/agenda?date=2025-10-23", "agenda");

    fireEvent.click(screen.getByRole("button", { name: "Month" }));

    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/month?date=2025-10-23");
  });

  it("switches from the agenda to the day view from the view tabs", () => {
    stubApi();
    renderPage("/calendar/agenda?date=2025-10-23", "agenda");

    fireEvent.click(screen.getByRole("button", { name: "Day" }));

    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/day?date=2025-10-23");
  });

  it("puts the full date and the day navigator in one row and the view tabs in the header row on desktop", async () => {
    stubApi();
    renderPage("/calendar/day?date=2025-10-23", "day");

    const row = screen.getByTestId("day-command-row");
    expect(within(row).getByRole("heading", { name: "Thursday, October 23" })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: "Today" })).toBeInTheDocument();
    expect(within(row).queryByRole("group", { name: "Calendar view" })).not.toBeInTheDocument();
    const header = screen.getByRole("heading", { name: "Calendar" }).closest("header");
    if (header === null) {
      throw new Error("The calendar heading is not inside the page header.");
    }
    expect(within(header).getByRole("group", { name: "Calendar view" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Calendar view" })).not.toBeInTheDocument();
    expect(screen.getAllByText("Thursday, October 23")).toHaveLength(1);
    expect(screen.queryByTestId("calendar-views-footer")).not.toBeInTheDocument();
    expect(await screen.findByTestId("day-next-up")).toBeInTheDocument();
    expect(screen.getByTestId("day-tomorrow")).toBeInTheDocument();
  });

  it(
    "floats the New Event button on a narrow screen with no bar background or border",
    withPhoneFilter(async () => {
      stubApi();
      renderPage("/calendar/day?date=2025-10-23", "day");

      const footer = screen.getByTestId("calendar-views-footer");
      expect(within(footer).getByRole("button", { name: "New Event" })).toBeInTheDocument();
      expect(footer.style.background).toBe("");
      expect(footer.style.borderTop).toBe("");
      expect(footer.style.pointerEvents).toBe("none");
      expect(screen.queryByTestId("day-next-up")).not.toBeInTheDocument();
    }),
  );

  it("shows the phone day view without a date heading or command row below 640px", async () => {
    const original = window.matchMedia;
    window.matchMedia = (query: string) => ({
      ...original(query),
      matches: query.includes("max-width"),
    });
    try {
      stubApi();
      renderPage("/calendar/day?date=2025-10-23", "day");

      expect(screen.queryByTestId("day-command-row")).not.toBeInTheDocument();
      await waitFor(() => expect(screen.getByTestId("day-timeline")).toBeInTheDocument());
      expect(screen.queryByText("Thursday, October 23")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /^Calendar filter/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Manage calendars" })).toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });

  it("has no search button, avatar or day scheduled count", () => {
    stubApi();
    renderPage("/calendar/agenda?date=2025-10-23", "agenda");

    expect(screen.queryByRole("button", { name: "Search" })).not.toBeInTheDocument();
    expect(screen.queryByText(/Scheduled/)).not.toBeInTheDocument();
  });
});

const NOVEMBER_BODY = {
  view: "month",
  startDate: "2026-11-01",
  endDate: "2026-11-30",
  days: Array.from({ length: 30 }, (_, index) => ({
    date: `2026-11-${String(index + 1).padStart(2, "0")}`,
    events: [],
  })),
};

const renderMonthPage = () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.includes("time-zone")
        ? jsonResponse({ status: 200, body: { timeZone: "UTC", isSet: false } })
        : jsonResponse({ status: 200, body: NOVEMBER_BODY }),
    ),
  );
  return render(
    <MemoryRouter initialEntries={["/calendar/month?date=2026-11-18"]}>
      <LocationProbe />
      <Routes>
        <Route element={<Outlet context={shellWith(readyCalendars([STUDIO]))} />}>
          <Route path="calendar" element={<CalendarLayout />}>
            <Route path="month" element={<CalendarViewsPage view="month" />} />
          </Route>
          <Route path="calendar/day" element={<p>Day view</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
};

describe("CalendarViewsPage view motion", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.localStorage.clear();
    delete document.documentElement.dataset.routeMotion;
  });

  it("sets no route motion on a date step and keeps the loaded body while the next period loads", async () => {
    delete document.documentElement.dataset.routeMotion;
    let viewCalls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("time-zone")) {
          return jsonResponse({ status: 200, body: { timeZone: "UTC", isSet: false } });
        }
        viewCalls += 1;
        return viewCalls === 1
          ? jsonResponse({ status: 200, body: viewBody })
          : new Promise<Response>(() => undefined);
      }),
    );
    renderPage("/calendar/week?date=2025-10-23", "week");
    expect(await screen.findByTestId("week-grid")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/week?date=2025-10-30");
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous" }));

    expect(document.documentElement.dataset.routeMotion).toBeUndefined();
    expect(screen.getByText("Oct 13 - 19")).toBeInTheDocument();
    expect(screen.getByTestId("week-grid")).toBeInTheDocument();
    expect(screen.queryByTestId("calendar-week-skeleton")).not.toBeInTheDocument();
  });

  it("marks a view switch as a view-body fade and keeps the date", () => {
    stubApi();
    renderPage("/calendar/agenda?date=2025-10-23", "agenda");

    fireEvent.click(screen.getByRole("button", { name: "Month" }));

    expect(document.documentElement.dataset.routeMotion).toBe("view-fade");
    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/month?date=2025-10-23");
  });
});

describe("CalendarViewsPage month view", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("renders the desktop month grid above 767 pixels and no mobile grid", async () => {
    renderMonthPage();

    expect(await screen.findByTestId("month-desktop-cell-2026-11-18")).toBeInTheDocument();
    expect(screen.queryByTestId("month-day-2026-11-18")).not.toBeInTheDocument();
  });

  it("renders the mobile month grid at 767 pixels or less and no desktop grid", async () => {
    const original = window.matchMedia;
    window.matchMedia = (query: string) => ({
      ...original(query),
      matches: query.includes("max-width"),
    });
    try {
      renderMonthPage();

      expect(await screen.findByTestId("month-day-2026-11-18")).toBeInTheDocument();
      expect(screen.queryByTestId("month-desktop-cell-2026-11-18")).not.toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });

  it("opens the day view when a desktop day number is clicked", async () => {
    renderMonthPage();

    fireEvent.click(await screen.findByTestId("month-desktop-day-2026-11-05"));

    expect(screen.getByTestId("location")).toHaveTextContent("/calendar/day?date=2026-11-05");
  });
});

const AGENDA_EVENT = {
  id: "1d2e3f4a-5b6c-4d7e-8f90-a1b2c3d4e5f6",
  calendarId: STUDIO.id,
  calendarName: "Studio",
  calendarColor: "teal",
  readOnly: false,
  title: "Standup",
  location: null,
  description: null,
  isAllDay: false,
  startsAt: "2025-10-23T09:00:00Z",
  endsAt: "2025-10-23T09:30:00Z",
  startDate: null,
  endDate: null,
};

const agendaBodyWith = (events: unknown[]) => ({
  view: "agenda",
  startDate: "2025-10-20",
  endDate: "2025-10-26",
  days: [{ date: "2025-10-23", events }],
});

const stubAgendaBody = (events: unknown[]) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) =>
      url.includes("time-zone")
        ? jsonResponse({ status: 200, body: { timeZone: "UTC", isSet: false } })
        : jsonResponse({ status: 200, body: agendaBodyWith(events) }),
    ),
  );
};

const renderAgendaPage = () => renderPage("/calendar/agenda?date=2025-10-23", "agenda");

describe("CalendarViewsPage agenda empty state", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it("shows the empty state when no events are coming up once the view has loaded", async () => {
    stubAgendaBody([]);
    renderAgendaPage();

    expect(await screen.findByTestId("agenda-empty")).toHaveTextContent("No upcoming events");
    expect(screen.getByTestId("agenda-empty")).toHaveTextContent("Use New Event to add one.");
  });

  it("shows no empty state while the view is still loading", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.includes("time-zone")
          ? jsonResponse({ status: 200, body: { timeZone: "UTC", isSet: false } })
          : new Promise<Response>(() => undefined),
      ),
    );
    renderAgendaPage();

    expect(screen.queryByTestId("agenda-empty")).not.toBeInTheDocument();
  });

  it("shows the list and no empty state for a day with events", async () => {
    stubAgendaBody([AGENDA_EVENT]);
    renderAgendaPage();

    expect(await screen.findByTestId(`agenda-event-${AGENDA_EVENT.id}`)).toBeInTheDocument();
    expect(screen.queryByTestId("agenda-empty")).not.toBeInTheDocument();
  });

  it(
    "shows the empty state when the calendar filter hides every coming event",
    withPhoneFilter(async () => {
      stubAgendaBody([AGENDA_EVENT]);
      renderAgendaPage();
      await screen.findByTestId(`agenda-event-${AGENDA_EVENT.id}`);

      fireEvent.click(screen.getByRole("button", { name: /^Calendar filter/ }));
      const filter = screen.getByRole("group", { name: "Calendar filter" });
      fireEvent.click(within(filter).getByRole("checkbox", { name: "Studio" }));

      expect(screen.getByTestId("agenda-empty")).toHaveTextContent("No upcoming events");
    }),
  );
});
