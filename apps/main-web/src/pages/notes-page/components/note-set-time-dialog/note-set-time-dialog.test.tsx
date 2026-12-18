// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render } from "@testing-library/react";
import { calendarSchema, familyIdSchema } from "@offgrid/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NewEventModal } from "../../../../calendar-events/new-event-modal/new-event-modal.js";
import { useCalendarTimeZone } from "../../../../calendar-views/use-calendar-time-zone.js";
import { useCalendars } from "../../../../calendars/use-calendars.js";
import { linkEventToNote } from "../../../../notes/set-time/link-event-to-note.js";
import { NoteSetTimeDialog } from "./note-set-time-dialog.js";
import type { NoteSetTimeDialogProps } from "./types.js";

vi.mock("../../../../calendar-events/new-event-modal/new-event-modal.js", () => ({
  NewEventModal: vi.fn(() => null),
}));

vi.mock("../../../../calendars/use-calendars.js", () => ({ useCalendars: vi.fn() }));

vi.mock("../../../../calendar-views/use-calendar-time-zone.js", () => ({
  useCalendarTimeZone: vi.fn(),
}));

vi.mock("../../../../notes/set-time/link-event-to-note.js", () => ({
  linkEventToNote: vi.fn(async () => undefined),
}));

const NOTE_ID = "6d7e8f90-a1b2-4c3d-8e4f-5a6b7c8d9e0f";
const EVENT_ID = "7e8f9a0b-b2c3-4d4e-9f5a-6b7c8d9e0f1a";
const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";
const PERSONAL_CALENDAR_ID = "1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b";
const FAMILY_CALENDAR_ID = "3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d";

const personalCalendar = calendarSchema.parse({
  id: PERSONAL_CALENDAR_ID,
  name: "Mine",
  color: "teal",
  familyId: null,
  isDefault: true,
  managedByModule: null,
});

const familyCalendar = calendarSchema.parse({
  id: FAMILY_CALENDAR_ID,
  name: "Family",
  color: "rose",
  familyId: FAMILY_ID,
  isDefault: true,
  managedByModule: null,
});

const readyCalendars = (listStatus: "loading" | "ready" | "failed" = "ready") => ({
  calendars: [personalCalendar, familyCalendar],
  listStatus,
  refreshCalendars: vi.fn(async () => undefined),
});

const renderDialog = (overrides: Partial<NoteSetTimeDialogProps> = {}) => {
  const props: NoteSetTimeDialogProps = {
    noteId: NOTE_ID,
    noteTitle: "Trip plan",
    owner: "personal",
    onClose: vi.fn(),
    onDone: vi.fn(),
    ...overrides,
  };
  render(<NoteSetTimeDialog {...props} />);
  return props;
};

const lastModalProps = () => {
  const call = vi.mocked(NewEventModal).mock.calls.at(-1);
  if (call === undefined) {
    throw new Error("NewEventModal was not rendered");
  }
  return call[0];
};

describe("NoteSetTimeDialog", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders nothing while the calendars are still loading", () => {
    vi.mocked(useCalendars).mockReturnValue(readyCalendars("loading"));
    vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "UTC" });

    renderDialog();

    expect(NewEventModal).not.toHaveBeenCalled();
  });

  it("opens the event form prefilled with the note title and the personal default calendar", () => {
    vi.mocked(useCalendars).mockReturnValue(readyCalendars());
    vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "Europe/Warsaw" });

    renderDialog({ owner: "personal" });

    const props = lastModalProps();
    expect(props.initialTitle).toBe("Trip plan");
    expect(props.initialCalendarId).toBe(PERSONAL_CALENDAR_ID);
    expect(props.timeZone).toBe("Europe/Warsaw");
  });

  it("defaults a family note to the family calendar", () => {
    vi.mocked(useCalendars).mockReturnValue(readyCalendars());
    vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "UTC" });

    renderDialog({ owner: FAMILY_ID });

    expect(lastModalProps().initialCalendarId).toBe(FAMILY_CALENDAR_ID);
  });

  it("links the created event to the note with the note's family", async () => {
    vi.mocked(useCalendars).mockReturnValue(readyCalendars());
    vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "UTC" });

    renderDialog({ owner: FAMILY_ID });
    await lastModalProps().afterCreate?.run(EVENT_ID);

    expect(linkEventToNote).toHaveBeenCalledWith(
      NOTE_ID,
      EVENT_ID,
      familyIdSchema.parse(FAMILY_ID),
    );
  });

  it("reports done and closes once the event is saved", () => {
    vi.mocked(useCalendars).mockReturnValue(readyCalendars());
    vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "UTC" });
    const props = renderDialog();

    lastModalProps().onSaved();

    expect(props.onDone).toHaveBeenCalledTimes(1);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("closes instead of waiting forever when the calendars cannot load", () => {
    vi.mocked(useCalendars).mockReturnValue(readyCalendars("failed"));
    vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "UTC" });
    const props = renderDialog();

    expect(props.onClose).toHaveBeenCalled();
    expect(NewEventModal).not.toHaveBeenCalled();
  });
});
