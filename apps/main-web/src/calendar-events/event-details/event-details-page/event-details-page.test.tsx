// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventSchema } from "@offgrid/contracts";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../../test-support/json-response.js";
import { FILE_LINK } from "../../event-links/fixtures.js";
import type { CalendarEventDetails } from "../types.js";
import { EventDetailsPage } from "./event-details-page.js";

const EVENT: CalendarEventDetails = calendarEventSchema.parse({
  id: "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f",
  calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  calendarName: "Studio",
  calendarColor: "teal",
  title: "Studio review",
  location: null,
  description: "Bring the deck",
  isAllDay: false,
  startsAt: "2026-11-16T09:00:00.000Z",
  endsAt: "2026-11-16T10:00:00.000Z",
  startDate: null,
  endDate: null,
  readOnly: false,
});

const stubFetch = (links: unknown[]) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) =>
      String(input).includes("/links")
        ? jsonResponse({ status: 200, body: { links } })
        : jsonResponse({ status: 200, body: { calendars: [], guests: [] } }),
    ),
  );
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <EventDetailsPage
        event={EVENT}
        status="ready"
        retry={vi.fn()}
        timeZone="UTC"
        onBack={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onSaveReminders={vi.fn()}
      />
    </MemoryRouter>,
  );

describe("EventDetailsPage linked items", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the linked items section with the linked file", async () => {
    stubFetch([FILE_LINK]);
    renderPage();

    expect(await screen.findByTestId("event-links-section")).toHaveTextContent("Linked items");
    expect(await screen.findByText("Plan.pdf")).toBeInTheDocument();
  });

  it("says that no linked items exist when the event has none", async () => {
    stubFetch([]);
    renderPage();

    expect(await screen.findByTestId("event-links-empty")).toHaveTextContent(
      "No linked items yet",
    );
  });
});
