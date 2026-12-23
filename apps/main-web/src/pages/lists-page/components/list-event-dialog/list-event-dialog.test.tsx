// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render } from "@testing-library/react";
import { calendarSchema, type NewCalendarEventInput } from "@offgrid/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NewEventModal } from "../../../../calendar-events/new-event-modal/new-event-modal.js";
import { useCalendarTimeZone } from "../../../../calendar-views/use-calendar-time-zone.js";
import { useCalendars } from "../../../../calendars/use-calendars.js";
import { createListEvent } from "../../../../lists/calendar-event/create-list-event.js";
import { ListEventDialog } from "./list-event-dialog.js";
import type { ListEventDialogProps } from "./types.js";

vi.mock("../../../../calendar-events/new-event-modal/new-event-modal.js", () => ({
  NewEventModal: vi.fn(() => null),
}));

vi.mock("../../../../calendars/use-calendars.js", () => ({ useCalendars: vi.fn() }));

vi.mock("../../../../calendar-views/use-calendar-time-zone.js", () => ({
  useCalendarTimeZone: vi.fn(),
}));

vi.mock("../../../../lists/calendar-event/create-list-event.js", () => ({
  createListEvent: vi.fn(async () => ({ id: "event-1" })),
}));

const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";

const calendar = (id: string, familyId: string | null) =>
  calendarSchema.parse({
    id,
    name: "Calendar",
    color: "teal",
    familyId,
    isDefault: true,
    managedByModule: null,
  });

const personal = calendar("1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b", null);
const family = calendar("3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d", FAMILY_ID);

const withCalendars = (
  listStatus: "loading" | "ready" | "failed" = "ready",
  calendars = [personal, family],
) => {
  vi.mocked(useCalendars).mockReturnValue({
    calendars,
    listStatus,
    refreshCalendars: vi.fn(async () => undefined),
  });
  vi.mocked(useCalendarTimeZone).mockReturnValue({ status: "ready", timeZone: "UTC" });
};

const renderDialog = (overrides: Partial<ListEventDialogProps> = {}) => {
  const props: ListEventDialogProps = {
    listId: "list-1",
    listTitle: "Groceries",
    listFamilyId: null,
    onClose: vi.fn(),
    onCalendarProblem: vi.fn(),
    onPreparingChange: vi.fn(),
    ...overrides,
  };
  render(<ListEventDialog {...props} />);
  return props;
};

const lastModalProps = () => {
  const call = vi.mocked(NewEventModal).mock.calls.at(-1);
  if (call === undefined) {
    throw new Error("NewEventModal was not rendered");
  }
  return call[0];
};

describe("ListEventDialog", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("reports that it is preparing and shows no form while the calendars load", () => {
    withCalendars("loading");

    const props = renderDialog();

    expect(NewEventModal).not.toHaveBeenCalled();
    expect(props.onPreparingChange).toHaveBeenCalledWith(true);
  });

  it("starts with the list title and the personal default calendar", () => {
    withCalendars();

    renderDialog();

    expect(lastModalProps().initialTitle).toBe("Groceries");
    expect(lastModalProps().initialCalendarId).toBe(personal.id);
  });

  it("starts with the family calendar for a family list", () => {
    withCalendars();

    renderDialog({ listFamilyId: FAMILY_ID });

    expect(lastModalProps().initialCalendarId).toBe(family.id);
  });

  it("creates the event through the list", async () => {
    withCalendars();
    renderDialog({ listFamilyId: FAMILY_ID });
    const request = { title: "Weekly shop" } as NewCalendarEventInput;

    await lastModalProps().createEvent?.(family.id, request);

    expect(createListEvent).toHaveBeenCalledWith([family], FAMILY_ID, "list-1", family.id, request);
  });

  it("closes once the event is saved", () => {
    withCalendars();
    const props = renderDialog();

    lastModalProps().onSaved();

    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("offers only the calendars of the list's scope", () => {
    withCalendars();

    renderDialog();
    expect(lastModalProps().calendars).toEqual([personal]);

    renderDialog({ listFamilyId: FAMILY_ID });
    expect(lastModalProps().calendars).toEqual([family]);
  });

  it("closes and says so when the calendars cannot load", () => {
    withCalendars("failed");

    const props = renderDialog();

    expect(props.onCalendarProblem).toHaveBeenCalledWith("load-failed");
    expect(props.onClose).toHaveBeenCalled();
    expect(NewEventModal).not.toHaveBeenCalled();
  });

  it("closes and says so when the list's scope has no calendar", () => {
    withCalendars("ready", [personal]);

    const props = renderDialog({ listFamilyId: FAMILY_ID });

    expect(props.onCalendarProblem).toHaveBeenCalledWith("none-offered");
    expect(props.onClose).toHaveBeenCalled();
    expect(NewEventModal).not.toHaveBeenCalled();
  });
});
