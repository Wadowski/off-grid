// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  cleanup,
  fireEvent,
  render as renderWithoutRouter,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { calendarEventSchema, calendarSchema } from "@offgrid/contracts";
import { webCalendarClient, webNotesClient, webRelationsClient } from "../../api/web-api-client.js";
import * as filesApi from "../../files/files-api.js";
import type { LinkableEvent } from "../../files/types.js";
import type { NoteListItem } from "../../notes/types.js";
import { ToastContext } from "../../toasts/toast-context.js";
import { createCalendarEvent } from "../create-calendar-event.js";
import { defaultEventForm } from "../event-form.js";
import { syncEventGuests } from "../guests/sync-event-guests.js";
import { useGuestCandidates } from "../guests/use-guest-candidates.js";
import { NewEventModal } from "./new-event-modal.js";

const render = (ui: ReactElement) => renderWithoutRouter(<MemoryRouter>{ui}</MemoryRouter>);

vi.mock("../create-calendar-event.js", () => ({
  createCalendarEvent: vi.fn(),
}));

vi.mock("../guests/sync-event-guests.js", () => ({
  syncEventGuests: vi.fn(async () => ({ toInvite: [], toRemove: [] })),
}));

vi.mock("../guests/use-guest-candidates.js", () => ({
  useGuestCandidates: vi.fn(() => ({ status: "ready", candidates: [], retry: vi.fn() })),
}));

vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "me" } }),
}));

vi.mock("../event-links/wait.js", () => ({
  wait: vi.fn(async () => undefined),
}));

vi.mock("../guests/use-event-guests.js", () => ({
  useEventGuests: vi.fn(() => ({ status: "ready", guests: [], retry: vi.fn() })),
}));

const BEN = "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c";

const CREATED_EVENT = calendarEventSchema.parse({
  id: "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f",
  calendarId: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  title: "Studio review",
  location: null,
  description: null,
  isAllDay: false,
  startsAt: "2026-07-01T10:00:00.000Z",
  endsAt: "2026-07-01T11:00:00.000Z",
  startDate: null,
  endDate: null,
  readOnly: false,
});

vi.mock("../../api/web-api-client.js", () => ({
  webCalendarClient: { updateCalendarEvent: vi.fn(), getTimeZone: vi.fn() },
  webNotesClient: { listNotes: vi.fn(), listSharedWithMe: vi.fn() },
  webRelationsClient: {
    listCrossEntityLinks: vi.fn(async () => []),
    createCrossEntityLink: vi.fn(async () => undefined),
  },
}));

const EVENT_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";

const STUDIO = calendarSchema.parse({
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "Studio",
  color: "teal",
  familyId: null,
  isDefault: false,
  managedByModule: null,
});

const renderModal = (handlers: { onClose?: () => void; onSaved?: () => void } = {}) =>
  render(
    <NewEventModal
      calendars={[STUDIO]}
      timeZone="Europe/Warsaw"
      onClose={handlers.onClose ?? vi.fn()}
      onSaved={handlers.onSaved ?? vi.fn()}
    />,
  );

const renderEditModal = (
  reminderOffsetsMinutes: readonly number[],
  onSaved: () => void = vi.fn(),
) =>
  render(
    <NewEventModal
      calendars={[STUDIO]}
      timeZone="Europe/Warsaw"
      onClose={vi.fn()}
      onSaved={onSaved}
      editing={{
        eventId: EVENT_ID,
        initialValues: {
          ...defaultEventForm({
            now: new Date("2026-07-01T09:20:00Z"),
            calendarId: STUDIO.id,
            timeZone: "Europe/Warsaw",
          }),
          title: "Studio review",
          reminderOffsetsMinutes,
        },
      }}
    />,
  );

const typeTitle = (title: string) =>
  fireEvent.change(screen.getByLabelText("Title"), { target: { value: title } });

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

const FAMILY_CALENDAR = calendarSchema.parse({
  id: "1d7e4c2b-6f3a-4b9e-8c5d-2a1f0e9b8c7d",
  name: "Family",
  color: "amber",
  familyId: "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d",
  isDefault: true,
  managedByModule: null,
});

const withMatchMedia = (matches: (query: string) => boolean, run: () => void) => {
  const original = window.matchMedia;
  window.matchMedia = (query: string) => ({ ...original(query), matches: matches(query) });
  try {
    run();
  } finally {
    window.matchMedia = original;
  }
};

describe("NewEventModal", () => {
  beforeEach(() => {
    vi.mocked(createCalendarEvent).mockReset();
    vi.mocked(webCalendarClient.updateCalendarEvent).mockReset();
    vi.mocked(syncEventGuests).mockResolvedValue({ toInvite: [], toRemove: [] });
    vi.mocked(useGuestCandidates).mockReturnValue({
      status: "ready",
      candidates: [],
      retry: vi.fn(),
    });
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    cleanup();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
  });

  it("opens as a bottom sheet on a phone", () => {
    renderModal();

    expect(screen.getByTestId("new-event-modal")).toHaveClass("og-dialog-sheet");
  });

  it("makes the form body the scroll container on a phone", () => {
    withMatchMedia(
      (query) => query.includes("max-width"),
      () => {
        renderModal();

        const modal = screen.getByTestId("new-event-modal");
        expect(modal).toHaveClass("og-dialog-sheet-column");
        expect(modal.querySelector("form")).toHaveStyle({ overflowY: "auto" });
      },
    );
  });

  it("shows the new event form with the calendar picked and the save action", () => {
    renderModal();

    expect(screen.getByRole("heading", { name: "New Event" })).toBeInTheDocument();
    expect(screen.getByLabelText("Calendar")).toHaveValue(STUDIO.id);
    expect(screen.getByRole("button", { name: "Create Event" })).toBeEnabled();
    expect(screen.getByTestId("guest-field")).toBeInTheDocument();
  });

  it("does not save an event without a title and says so on the title field", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(screen.getByText("Enter an event title.")).toBeInTheDocument();
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it("says a title over 200 characters is too long and saves nothing", () => {
    renderModal();
    typeTitle("a".repeat(201));

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(screen.getByText("The title must be 200 characters or fewer.")).toBeInTheDocument();
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it("refuses an end before the start with the server's message and saves nothing", () => {
    renderModal();
    typeTitle("Studio review");
    fireEvent.change(screen.getByLabelText("Start date"), { target: { value: "2030-05-10" } });
    fireEvent.change(screen.getByLabelText("End date"), { target: { value: "2030-05-10" } });
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "12:00" } });
    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "10:00" } });

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(screen.getByText("The event must not end before it starts")).toBeInTheDocument();
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it("says the start and end are missing when a time is blank, and saves nothing", () => {
    renderModal();
    typeTitle("Studio review");
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a start and end date and time.");
    expect(screen.queryByText("We could not save this event. Try again.")).not.toBeInTheDocument();
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it("saves the event to the picked calendar and reports it saved", async () => {
    const onSaved = vi.fn();
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    vi.mocked(syncEventGuests).mockResolvedValue({ toInvite: [], toRemove: [] });
    renderModal({ onSaved });
    typeTitle("Studio review");

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(createCalendarEvent).toHaveBeenCalledWith(
      STUDIO.id,
      expect.objectContaining({ title: "Studio review", isAllDay: false }),
    );
  });

  it("keeps the form open and says so when the server refuses the save", async () => {
    const onSaved = vi.fn();
    vi.mocked(createCalendarEvent).mockRejectedValue(new Error("down"));
    renderModal({ onSaved });
    typeTitle("Studio review");

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not save this event. Try again.",
    );
    expect(onSaved).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Create Event" })).toBeEnabled();
  });

  it("invites the chosen family members after the event is created", async () => {
    const onSaved = vi.fn();
    vi.mocked(useGuestCandidates).mockReturnValue({
      status: "ready",
      candidates: [
        { userId: BEN, name: "Ben", familyId: "family-smiths", familyName: "The Smiths" },
      ],
      retry: vi.fn(),
    });
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    vi.mocked(syncEventGuests).mockResolvedValue({ toInvite: [], toRemove: [] });
    renderModal({ onSaved });
    typeTitle("Studio review");
    fireEvent.click(screen.getByRole("button", { name: "Add guests" }));
    fireEvent.click(screen.getByTestId(`guest-option-${BEN}`));

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(syncEventGuests).toHaveBeenCalledWith(CREATED_EVENT.id, {
      toInvite: [BEN],
      toRemove: [],
    });
  });

  it("keeps the form open and says so when a guest cannot be invited", async () => {
    const onSaved = vi.fn();
    vi.mocked(useGuestCandidates).mockReturnValue({
      status: "ready",
      candidates: [
        { userId: BEN, name: "Ben", familyId: "family-smiths", familyName: "The Smiths" },
      ],
      retry: vi.fn(),
    });
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    vi.mocked(syncEventGuests).mockResolvedValue({ toInvite: [BEN], toRemove: [] });
    renderModal({ onSaved });
    typeTitle("Studio review");
    fireEvent.click(screen.getByRole("button", { name: "Add guests" }));
    fireEvent.click(screen.getByTestId(`guest-option-${BEN}`));

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event saved, but some guests could not be invited. Try again.",
    );
    expect(onSaved).not.toHaveBeenCalled();
    expect(createCalendarEvent).toHaveBeenCalledTimes(1);
  });

  it("closes without saving when Cancel is pressed, and sends no request", () => {
    const onClose = vi.fn();
    renderModal({ onClose });
    typeTitle("Studio review");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it("creates the event with its reminders converted to minutes", async () => {
    const onSaved = vi.fn();
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    renderModal({ onSaved });
    typeTitle("Studio review");
    fireEvent.click(screen.getByTestId("reminder-add"));
    fireEvent.change(screen.getByTestId("reminder-amount-0"), { target: { value: "2" } });
    fireEvent.change(screen.getByTestId("reminder-unit-0"), { target: { value: "hour" } });

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(createCalendarEvent).toHaveBeenCalledWith(
      STUDIO.id,
      expect.objectContaining({ reminderOffsetsMinutes: [120] }),
    );
  });

  it("creates the event without reminder offsets when there are none", async () => {
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    const onSaved = vi.fn();
    renderModal({ onSaved });
    typeTitle("Studio review");

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(createCalendarEvent).toHaveBeenCalledWith(
      STUDIO.id,
      expect.not.objectContaining({ reminderOffsetsMinutes: expect.anything() }),
    );
  });

  it("blocks the save and focuses the first invalid reminder", () => {
    renderModal();
    typeTitle("Studio review");
    fireEvent.click(screen.getByTestId("reminder-add"));
    fireEvent.click(screen.getByTestId("reminder-add"));
    fireEvent.change(screen.getByTestId("reminder-amount-1"), { target: { value: "15" } });

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(createCalendarEvent).not.toHaveBeenCalled();
    expect(screen.getByTestId("reminder-amount-1")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByTestId("reminder-amount-1")).toHaveFocus();
  });

  it("fills the edit form with the reminders of the event", () => {
    renderEditModal([90, 120]);

    expect(screen.getByTestId("reminder-amount-0")).toHaveValue(90);
    expect(screen.getByTestId("reminder-amount-1")).toHaveValue(2);
    expect(screen.getByTestId("reminder-unit-1")).toHaveValue("hour");
  });

  it("saves a reminder-only change as the only field of the update", async () => {
    const onSaved = vi.fn();
    vi.mocked(webCalendarClient.updateCalendarEvent).mockResolvedValue(undefined as never);
    renderEditModal([15], onSaved);
    fireEvent.change(screen.getByTestId("reminder-amount-0"), { target: { value: "1" } });
    fireEvent.change(screen.getByTestId("reminder-unit-0"), { target: { value: "day" } });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(webCalendarClient.updateCalendarEvent).toHaveBeenCalledWith(EVENT_ID, {
      reminderOffsetsMinutes: [1440],
    });
  });

  it("sends an empty list when every reminder was removed", async () => {
    const onSaved = vi.fn();
    vi.mocked(webCalendarClient.updateCalendarEvent).mockResolvedValue(undefined as never);
    renderEditModal([15], onSaved);
    fireEvent.click(screen.getByTestId("reminder-remove-0"));

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(webCalendarClient.updateCalendarEvent).toHaveBeenCalledWith(EVENT_ID, {
      reminderOffsetsMinutes: [],
    });
  });

  it("sends no request when the edit form is saved unchanged", async () => {
    const onSaved = vi.fn();
    renderEditModal([15, 60], onSaved);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(webCalendarClient.updateCalendarEvent).not.toHaveBeenCalled();
  });

  it("keeps the edit form open with the save-failed alert when the update fails", async () => {
    vi.mocked(webCalendarClient.updateCalendarEvent).mockRejectedValue(new Error("down"));
    renderEditModal([15]);
    fireEvent.click(screen.getByTestId("reminder-remove-0"));

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not save this event. Try again.",
    );
  });

  describe("calendar picker", () => {
    it("shows the picked calendar's name and swatch on a phone", () => {
      withMatchMedia(
        (query) => query.includes("max-width"),
        () => {
          renderModal();

          expect(screen.getByLabelText("Calendar")).toHaveDisplayValue("Studio");
          expect(screen.getByTestId("select-swatch")).toHaveStyle({ backgroundColor: "#0f9488" });
        },
      );
    });

    it("switches to another calendar on a phone", () => {
      withMatchMedia(
        (query) => query.includes("max-width"),
        () => {
          render(
            <NewEventModal
              calendars={[STUDIO, FAMILY_CALENDAR]}
              timeZone="Europe/Warsaw"
              onClose={vi.fn()}
              onSaved={vi.fn()}
            />,
          );

          fireEvent.change(screen.getByLabelText("Calendar"), {
            target: { value: FAMILY_CALENDAR.id },
          });

          expect(screen.getByLabelText("Calendar")).toHaveValue(FAMILY_CALENDAR.id);
          expect(screen.getByTestId("select-swatch")).toHaveStyle({ backgroundColor: "#d38a0e" });
        },
      );
    });

    it("keeps the desktop picker without a swatch", () => {
      renderModal();

      expect(screen.getByLabelText("Calendar")).toHaveValue(STUDIO.id);
      expect(screen.queryByTestId("select-swatch")).not.toBeInTheDocument();
    });
  });
});

describe("NewEventModal after-create link step", () => {
  const LINK_FAILED = "The event was saved, but it could not be linked to this note.";

  beforeEach(() => {
    vi.mocked(createCalendarEvent).mockReset();
    vi.mocked(syncEventGuests).mockResolvedValue({ toInvite: [], toRemove: [] });
    vi.mocked(useGuestCandidates).mockReturnValue({
      status: "ready",
      candidates: [],
      retry: vi.fn(),
    });
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    cleanup();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
  });

  const renderWithLinkStep = (run: (eventId: string) => Promise<void>, onSaved = vi.fn()) =>
    render(
      <NewEventModal
        calendars={[STUDIO, FAMILY_CALENDAR]}
        timeZone="Europe/Warsaw"
        onClose={vi.fn()}
        onSaved={onSaved}
        initialTitle="Trip plan"
        initialCalendarId={FAMILY_CALENDAR.id}
        afterCreate={{
          run,
          failedTextId: "notes.setTime.linkFailed",
          retryTextId: "notes.setTime.retryLink",
        }}
      />,
    );

  it("prefills the title and the calendar it is given", () => {
    renderWithLinkStep(vi.fn(async () => undefined));

    expect(screen.getByLabelText("Title")).toHaveValue("Trip plan");
    expect(screen.getByLabelText("Calendar")).toHaveValue(FAMILY_CALENDAR.id);
  });

  it("creates the event through the given creator instead of the calendar call", async () => {
    const onSaved = vi.fn();
    const createEvent = vi.fn(async () => CREATED_EVENT);
    render(
      <NewEventModal
        calendars={[STUDIO]}
        timeZone="UTC"
        onClose={vi.fn()}
        onSaved={onSaved}
        initialTitle="Trip plan"
        createEvent={createEvent}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(createEvent).toHaveBeenCalledWith(
      STUDIO.id,
      expect.objectContaining({ title: "Trip plan" }),
    );
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it("keeps the form and its title when the given creator fails", async () => {
    const onSaved = vi.fn();
    render(
      <NewEventModal
        calendars={[STUDIO]}
        timeZone="UTC"
        onClose={vi.fn()}
        onSaved={onSaved}
        initialTitle="Trip plan"
        createEvent={vi.fn(async () => Promise.reject(new Error("down")))}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not save this event. Try again.",
    );
    expect(screen.getByLabelText("Title")).toHaveValue("Trip plan");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("reports saved only after the event is created and linked", async () => {
    const onSaved = vi.fn();
    const run = vi.fn(async () => undefined);
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    renderWithLinkStep(run, onSaved);

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(run).toHaveBeenCalledWith(CREATED_EVENT.id);
  });

  it("keeps the modal open with a retry when the link fails, and retries only the link", async () => {
    const onSaved = vi.fn();
    const run = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce(undefined);
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    renderWithLinkStep(run, onSaved);

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(LINK_FAILED);
    expect(onSaved).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Create Event" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("new-event-retry-link"));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(run).toHaveBeenCalledTimes(2);
    expect(run).toHaveBeenLastCalledWith(CREATED_EVENT.id);
    expect(createCalendarEvent).toHaveBeenCalledTimes(1);
  });
});

describe("NewEventModal link picks in create mode", () => {
  const CHECKUP = {
    id: "e1",
    title: "Checkup",
    startsAt: "2026-07-02T09:00:00.000Z",
    isAllDay: false,
    startDate: null,
    calendarName: "Family",
    calendarColor: "amber",
  } as unknown as LinkableEvent;
  const TRIP_NOTE = {
    id: "n1",
    title: "Trip plan",
    ownerUserId: "me",
    ownerFamilyId: null,
  } as unknown as NoteListItem;
  const FAMILY_ID = FAMILY_CALENDAR.familyId;
  const linkFrom = (targetType: string, targetId: string) =>
    expect.objectContaining({
      sourceType: "calendar-event",
      sourceId: EVENT_ID,
      targetType,
      targetId,
    });

  let searchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.mocked(createCalendarEvent).mockReset();
    vi.mocked(createCalendarEvent).mockResolvedValue(CREATED_EVENT);
    vi.mocked(syncEventGuests).mockResolvedValue({ toInvite: [], toRemove: [] });
    vi.mocked(useGuestCandidates).mockReturnValue({
      status: "ready",
      candidates: [],
      retry: vi.fn(),
    });
    vi.mocked(webRelationsClient.createCrossEntityLink).mockReset();
    vi.mocked(webRelationsClient.createCrossEntityLink).mockResolvedValue(undefined as never);
    vi.mocked(webCalendarClient.getTimeZone).mockResolvedValue({ timeZone: "UTC", isSet: true });
    vi.mocked(webNotesClient.listSharedWithMe).mockResolvedValue({ groups: [] } as never);
    vi.mocked(webNotesClient.listNotes).mockResolvedValue({
      items: [TRIP_NOTE],
      nextCursor: null,
    } as never);
    searchSpy = vi
      .spyOn(filesApi, "searchLinkableEvents")
      .mockResolvedValue({ events: [CHECKUP], nextCursor: null });
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  });

  afterEach(() => {
    cleanup();
    searchSpy.mockRestore();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
  });

  const renderCreateWithLinks = (onSaved: () => void = vi.fn()) =>
    render(
      <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
        <NewEventModal
          calendars={[STUDIO, FAMILY_CALENDAR]}
          timeZone="Europe/Warsaw"
          onClose={vi.fn()}
          onSaved={onSaved}
          initialTitle="Dentist"
          initialCalendarId={FAMILY_CALENDAR.id}
        />
      </ToastContext.Provider>,
    );

  const pickInLinkPicker = async (typeName: string, rowId: string) => {
    fireEvent.click(screen.getByTestId("event-links-add"));
    const types = await screen.findByRole("group", { name: "Type of item to link" });
    fireEvent.click(within(types).getByRole("button", { name: typeName }));
    fireEvent.click(await screen.findByTestId(`link-picker-row-${rowId}`));
    await waitFor(() => expect(screen.queryByTestId("link-picker")).not.toBeInTheDocument());
  };

  const linkedItems = () => within(screen.getByTestId("event-links-section"));

  const removeFromLinks = (title: string) => {
    fireEvent.click(linkedItems().getByRole("button", { name: `Link actions for ${title}` }));
    fireEvent.click(
      within(screen.getByRole("menu", { name: `Link actions for ${title}` })).getByTestId(
        "entity-link-remove-action",
      ),
    );
  };

  it("offers one Link an entity control and lists no linked items before a pick", () => {
    renderCreateWithLinks();

    expect(screen.getByTestId("event-links-add")).toBeInTheDocument();
    expect(screen.getByTestId("event-links-empty")).toBeInTheDocument();
  });

  it("lists a picked event and a picked note as linked, and removes the note before saving", async () => {
    renderCreateWithLinks();

    await pickInLinkPicker("Event", "e1");
    await pickInLinkPicker("Note", "n1");

    expect(linkedItems().getByText("Checkup", { exact: true })).toBeInTheDocument();
    expect(linkedItems().getByText("Trip plan", { exact: true })).toBeInTheDocument();

    removeFromLinks("Trip plan");

    expect(linkedItems().queryByText("Trip plan", { exact: true })).not.toBeInTheDocument();
    expect(linkedItems().getByText("Checkup", { exact: true })).toBeInTheDocument();
  });

  it("shows an event already picked as linked and does not offer it again", async () => {
    renderCreateWithLinks();

    await pickInLinkPicker("Event", "e1");
    fireEvent.click(screen.getByTestId("event-links-add"));
    fireEvent.click(
      within(await screen.findByRole("group", { name: "Type of item to link" })).getByRole(
        "button",
        { name: "Event" },
      ),
    );

    const row = await screen.findByTestId("link-picker-row-e1");
    expect(row).toHaveAttribute("data-linked", "true");
    expect(row).toHaveAttribute("aria-disabled", "true");
  });

  it("links only the picks left after a removal once the event is saved", async () => {
    const onSaved = vi.fn();
    renderCreateWithLinks(onSaved);

    await pickInLinkPicker("Event", "e1");
    await pickInLinkPicker("Note", "n1");
    removeFromLinks("Trip plan");

    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(createCalendarEvent).toHaveBeenCalledTimes(1);
    expect(webRelationsClient.createCrossEntityLink).toHaveBeenCalledTimes(1);
    expect(webRelationsClient.createCrossEntityLink).toHaveBeenCalledWith(
      linkFrom("calendar-event", "e1"),
      FAMILY_ID,
    );
  });

  it("keeps the event saved when a link fails, and saving again retries only the failed link", async () => {
    const onSaved = vi.fn();
    vi.mocked(webRelationsClient.createCrossEntityLink).mockImplementation(async (input) => {
      if (input.targetType === "note") {
        throw new Error("down");
      }
      return undefined as never;
    });
    renderCreateWithLinks(onSaved);

    await pickInLinkPicker("Event", "e1");
    await pickInLinkPicker("Note", "n1");
    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event saved, but some linked items could not be added. Try again.",
    );
    expect(onSaved).not.toHaveBeenCalled();
    expect(createCalendarEvent).toHaveBeenCalledTimes(1);

    vi.mocked(webRelationsClient.createCrossEntityLink).mockClear();
    vi.mocked(webRelationsClient.createCrossEntityLink).mockResolvedValue(undefined as never);
    fireEvent.click(screen.getByRole("button", { name: "Create Event" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(createCalendarEvent).toHaveBeenCalledTimes(1);
    expect(webRelationsClient.createCrossEntityLink).toHaveBeenCalledTimes(1);
    expect(webRelationsClient.createCrossEntityLink).toHaveBeenCalledWith(
      linkFrom("note", "n1"),
      FAMILY_ID,
    );
  });
});
