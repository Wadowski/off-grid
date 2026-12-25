// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventSchema } from "@offgrid/contracts";
import { tokens } from "@offgrid/ui";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../../test-support/json-response.js";
import type { CalendarEventDetails } from "../types.js";
import { EventDetailsPage } from "./event-details-page.js";

import type { EntityLinkRecord as EventLinkRecord } from "../../../relations/types.js";

const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
const EVENT_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
const LINK_ID = "e4f5a6b7-c8d9-4e0f-9a1b-3c4d5e6f7081";

const FILE_LINK = {
  id: LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FILE_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  canRemove: true,
  title: "Plan.pdf",
  end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
} as EventLinkRecord;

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

const renderPage = (event: CalendarEventDetails = EVENT) =>
  render(
    <MemoryRouter>
      <EventDetailsPage
        event={event}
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

    expect(await screen.findByTestId("event-links-empty")).toHaveTextContent("No linked items yet");
  });

  it("shows no Link item control to the owner in the details, only in the edit form", async () => {
    stubFetch([]);
    renderPage();

    expect(await screen.findByTestId("event-links-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("event-links-add")).not.toBeInTheDocument();
  });

  it("shows no Link item control to a guest of the event", async () => {
    stubFetch([]);
    renderPage({ ...EVENT, readOnly: true });

    expect(await screen.findByTestId("event-links-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("event-links-add")).not.toBeInTheDocument();
  });
});

describe("EventDetailsPage layout", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("offers editing but no delete control for a meal plan event", () => {
    stubFetch([]);
    renderPage({ ...EVENT, plannedMeal: { itemId: EVENT_ID, date: "2026-11-16" } });

    expect(screen.getByRole("button", { name: "Edit Event" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Delete event" })).toBeNull();
  });

  it("lays the cards out with no body padding and the compact gap", async () => {
    stubFetch([]);
    renderPage();

    const body = (await screen.findByTestId("event-details-date-card")).parentElement;
    expect(body?.style.padding).toBe("");
    expect(body?.style.gap).toBe(tokens.space[2]);
  });
});
