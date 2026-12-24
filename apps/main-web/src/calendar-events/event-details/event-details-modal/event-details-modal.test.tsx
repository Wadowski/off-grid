// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventSchema } from "@offgrid/contracts";
import { tokens } from "@offgrid/ui";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../../test-support/json-response.js";
import type { CalendarEventDetails } from "../types.js";
import { EventDetailsModal } from "./event-details-modal.js";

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
  location: "West Gate",
  description: "Bring the deck",
  isAllDay: false,
  startsAt: "2026-11-16T09:00:00.000Z",
  endsAt: "2026-11-16T10:00:00.000Z",
  startDate: null,
  endDate: null,
  readOnly: false,
});

const originalShowModal = HTMLDialogElement.prototype.showModal;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
});

afterEach(() => {
  HTMLDialogElement.prototype.showModal = originalShowModal;
});

const renderModal = (ui: ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

const stubLinksFetch = (links: unknown[]) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/links")) {
        return jsonResponse({ status: 200, body: { links } });
      }
      return jsonResponse({ status: 200, body: { calendars: [], guests: [] } });
    }),
  );
};

const handlers = () => ({
  onClose: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onSaveReminders: vi.fn().mockResolvedValue(undefined),
  retry: vi.fn(),
});

describe("EventDetailsModal", () => {
  it("shows the details and the edit and delete controls to an owner or editor", () => {
    renderModal(<EventDetailsModal event={EVENT} status="ready" timeZone="UTC" {...handlers()} />);

    expect(screen.getByText("Studio review")).toBeInTheDocument();
    expect(screen.getByText("West Gate")).toBeInTheDocument();
    expect(screen.getByText("Bring the deck")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Event" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete event" })).toBeInTheDocument();
  });

  it("offers editing but no delete control for a meal plan event", () => {
    renderModal(
      <EventDetailsModal
        event={{ ...EVENT, plannedMeal: { itemId: EVENT_ID, date: "2026-11-16" } }}
        status="ready"
        timeZone="UTC"
        {...handlers()}
      />,
    );

    expect(screen.getByRole("button", { name: "Edit Event" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete event" })).not.toBeInTheDocument();
    expect(screen.getByTestId("event-details-planned-meal")).toBeInTheDocument();
  });

  it("keeps the dialog padding around its cards", () => {
    renderModal(<EventDetailsModal event={EVENT} status="ready" timeZone="UTC" {...handlers()} />);

    const body = screen.getByTestId("event-details-date-card").parentElement;
    expect(body?.style.paddingLeft).toBe(tokens.space[5]);
    expect(body?.style.paddingRight).toBe(tokens.space[5]);
    expect(body?.style.paddingBottom).toBe(tokens.space[5]);
  });

  it("shows the event read-only to a guest, with no edit or delete control", () => {
    renderModal(
      <EventDetailsModal
        event={{ ...EVENT, readOnly: true }}
        status="ready"
        timeZone="UTC"
        {...handlers()}
      />,
    );

    expect(screen.queryByRole("button", { name: "Edit Event" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete event" })).not.toBeInTheDocument();
    expect(screen.getByRole("note")).toBeInTheDocument();
  });

  it("shows the linked items after the notes and before the reminders", async () => {
    stubLinksFetch([FILE_LINK]);
    renderModal(
      <EventDetailsModal
        event={{ ...EVENT, readOnly: true, reminderOffsetsMinutes: [30] }}
        status="ready"
        timeZone="UTC"
        {...handlers()}
      />,
    );

    const linkedItem = await screen.findByText("Plan.pdf");
    const notes = screen.getByText("Bring the deck");
    const reminders = screen.getByRole("button", { name: "Save reminders" });
    expect(
      notes.compareDocumentPosition(linkedItem) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      linkedItem.compareDocumentPosition(reminders) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    vi.unstubAllGlobals();
  });

  it("gives a guest a reminders card that saves only their own reminders", async () => {
    const props = handlers();
    renderModal(
      <EventDetailsModal
        event={{ ...EVENT, readOnly: true, reminderOffsetsMinutes: [30] }}
        status="ready"
        timeZone="UTC"
        {...props}
      />,
    );

    expect(screen.getByRole("group", { name: "Reminders" })).toBeInTheDocument();
    expect(screen.getByTestId("reminder-amount-0")).toHaveValue(30);
    fireEvent.click(screen.getByTestId("reminder-add"));
    fireEvent.click(screen.getByRole("button", { name: "Save reminders" }));

    await waitFor(() => expect(props.onSaveReminders).toHaveBeenCalledWith([30, 15]));
  });

  it("gives an owner or editor no reminders card", () => {
    renderModal(<EventDetailsModal event={EVENT} status="ready" timeZone="UTC" {...handlers()} />);

    expect(screen.queryByRole("group", { name: "Reminders" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save reminders" })).not.toBeInTheDocument();
  });

  it("shows the not-found text when the event no longer exists", () => {
    renderModal(
      <EventDetailsModal event={undefined} status="notFound" timeZone="UTC" {...handlers()} />,
    );

    expect(screen.getByText("This event is no longer available.")).toBeInTheDocument();
  });

  it("shows the details skeleton while the event loads and keeps the close control usable", () => {
    renderModal(
      <EventDetailsModal event={undefined} status="loading" timeZone="UTC" {...handlers()} />,
    );

    expect(screen.getByTestId("event-details-skeleton")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeEnabled();
    expect(screen.getByTestId("event-details-skeleton")).toContainElement(
      screen.getByText(/Loading/),
    );
  });

  it("calls the delete handler when the delete control is pressed", () => {
    const props = handlers();
    renderModal(<EventDetailsModal event={EVENT} status="ready" timeZone="UTC" {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "Delete event" }));
    expect(props.onDelete).toHaveBeenCalledTimes(1);
  });
});
