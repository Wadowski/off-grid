// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CalendarsPage } from "../../pages/calendars-page/calendars-page.js";
import type { ShellContext } from "../../types.js";
import { CalendarManagementLayout } from "./calendar-management-layout.js";

const SHELL: ShellContext = {
  families: [],
  listStatus: "ready",
  createStatus: "idle",
  submitFamily: vi.fn(async () => true),
  refreshFamilies: vi.fn(async () => undefined),
  calendars: {
    calendars: [],
    listStatus: "ready",
    refreshCalendars: vi.fn(async () => undefined),
  },
};

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<Outlet context={SHELL} />}>
          <Route element={<CalendarManagementLayout />}>
            <Route path="calendar/calendars" element={<CalendarsPage />} />
            <Route path="calendar/new" element={<p>Editor</p>} />
          </Route>
        </Route>
      </Routes>
    </MemoryRouter>,
  );

const withNarrowScreen = (run: () => void) => () => {
  const original = window.matchMedia;
  window.matchMedia = (query: string) => ({
    ...original(query),
    matches: query.includes("max-width"),
  });
  try {
    run();
  } finally {
    window.matchMedia = original;
  }
};

describe("CalendarManagementLayout", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the calendars list beside the editor on a wide screen", () => {
    renderAt("/calendar/new");

    expect(screen.getByRole("button", { name: "New calendar" })).toBeInTheDocument();
    expect(screen.getByText("Editor")).toBeInTheDocument();
  });

  it("asks to choose a calendar beside the list on a wide screen", () => {
    renderAt("/calendar/calendars");

    expect(screen.getByRole("button", { name: "New calendar" })).toBeInTheDocument();
    expect(screen.getByText("Choose a calendar to edit it.")).toBeInTheDocument();
  });

  it(
    "shows only the editor on a narrow screen",
    withNarrowScreen(() => {
      renderAt("/calendar/new");

      expect(screen.getByText("Editor")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "New calendar" })).not.toBeInTheDocument();
    }),
  );

  it(
    "shows the calendars list on its own page on a narrow screen",
    withNarrowScreen(() => {
      renderAt("/calendar/calendars");

      expect(screen.getByRole("button", { name: "New calendar" })).toBeInTheDocument();
      expect(screen.queryByText("Choose a calendar to edit it.")).not.toBeInTheDocument();
    }),
  );
});
