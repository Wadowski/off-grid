// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient, webRelationsClient } from "../api/web-api-client.js";
import { ToastContext } from "../toasts/toast-context.js";
import * as filesApi from "../files/files-api.js";
import type { Drive, FileEntry, LinkableEvent } from "../files/types.js";
import { LinkPicker } from "./link-picker.js";
import type { LinkPickerProps } from "./types.js";

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;
const DENTIST_TITLE = "Dentist with Dr Smith";

const event = (id: string, title: string, startsAt: string, overrides = {}) =>
  ({
    id,
    title,
    startsAt,
    isAllDay: false,
    startDate: null,
    calendarName: "Home",
    calendarColor: "blue",
    ...overrides,
  }) as unknown as LinkableEvent;

const DENTIST = event("e1", DENTIST_TITLE, "2026-11-20T09:00:00.000Z");
const LUNCH = event("e2", "Team lunch", "2026-11-21T12:00:00.000Z");
const HOLIDAY = event("e3", "Holiday", "2026-11-21T00:00:00.000Z", {
  isAllDay: true,
  startDate: "2026-11-21",
});

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.spyOn(webCalendarClient, "getTimeZone").mockResolvedValue({
    timeZone: "UTC",
    isSet: true,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});

const renderPicker = (linkedEventIds: ReadonlySet<string> = new Set()) => {
  const showToast = vi.fn(() => "toast-1");
  const onLinked = vi.fn();
  const onClose = vi.fn();
  render(
    <ToastContext.Provider value={{ showToast, dismissToast: vi.fn() }}>
      <LinkPicker
        subject={{ type: "file", id: FILE_ID }}
        targetTypes={["calendar-event"]}
        familyId={FAMILY_ID}
        linkedIdsByType={{ "calendar-event": linkedEventIds, file: new Set(), note: new Set() }}
        onLinked={onLinked}
        onClose={onClose}
      />
    </ToastContext.Provider>,
  );
  return { showToast, onLinked, onClose };
};

const listEvents = (events: LinkableEvent[], nextCursor: string | null = null) =>
  vi.spyOn(filesApi, "searchLinkableEvents").mockResolvedValue({ events, nextCursor });

describe("LinkPicker with an event target", () => {
  it("is a dialog named by its title with a labelled search field", async () => {
    listEvents([DENTIST]);
    renderPicker();

    expect(screen.getByRole("dialog", { name: "Link an entity" })).toBeInTheDocument();
    expect(screen.getByLabelText("Search events")).toBeInTheDocument();
    await screen.findByTestId("link-picker-row-e1");
  });

  it("shows a skeleton while the events load", () => {
    vi.spyOn(filesApi, "searchLinkableEvents").mockReturnValue(new Promise(() => undefined));
    renderPicker();

    expect(screen.getByTestId("link-picker-skeleton")).toBeInTheDocument();
  });

  it("lists the events under their day with the time and the all-day label", async () => {
    listEvents([DENTIST, LUNCH, HOLIDAY]);
    renderPicker();

    const friday = await screen.findByTestId("link-picker-day-2026-11-20");
    const saturday = screen.getByTestId("link-picker-day-2026-11-21");
    expect(friday).toHaveTextContent("Friday, November 20");
    expect(
      within(friday).getByRole("button", { name: `${DENTIST_TITLE} 9:00 AM` }),
    ).toBeInTheDocument();
    expect(within(saturday).getByRole("button", { name: /Team lunch/ })).toBeInTheDocument();
    expect(within(saturday).getByRole("button", { name: /Holiday.*All day/ })).toBeInTheDocument();
  });

  it("links the chosen event with the family of the drive, then closes and reports it", async () => {
    listEvents([DENTIST]);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { showToast, onLinked, onClose } = renderPicker();

    fireEvent.click(await screen.findByRole("button", { name: new RegExp(DENTIST_TITLE) }));

    await waitFor(() => expect(onLinked).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith(
      { sourceType: "file", sourceId: FILE_ID, targetType: "calendar-event", targetId: "e1" },
      FAMILY_ID,
    );
    expect(showToast).toHaveBeenCalledWith({
      tone: "success",
      textId: "linkPicker.linked.calendar-event",
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("marks an already linked event as linked and does not link it again", async () => {
    listEvents([DENTIST]);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    renderPicker(new Set(["e1"]));

    const row = await screen.findByRole("button", { name: new RegExp(DENTIST_TITLE) });
    expect(row).toHaveAttribute("aria-disabled", "true");
    expect(row).toHaveTextContent("Linked");
    fireEvent.click(row);

    expect(create).not.toHaveBeenCalled();
  });

  it("searches by the typed title", async () => {
    const search = listEvents([DENTIST, LUNCH]);
    renderPicker();
    await screen.findByTestId("link-picker-row-e1");

    fireEvent.change(screen.getByLabelText("Search events"), { target: { value: "lunch" } });

    await waitFor(() => expect(search).toHaveBeenLastCalledWith({ query: "lunch", limit: 25 }));
  });

  it("says there are no upcoming events when the list is empty", async () => {
    listEvents([]);
    renderPicker();

    expect(await screen.findByTestId("link-picker-empty")).toHaveTextContent("No upcoming events");
  });

  it("says no event matches when a search finds nothing", async () => {
    listEvents([]);
    renderPicker();
    await screen.findByTestId("link-picker-empty");

    fireEvent.change(screen.getByLabelText("Search events"), { target: { value: "zzz" } });

    expect(await screen.findByTestId("link-picker-empty-search")).toHaveTextContent(
      "No events match your search",
    );
  });

  it("shows the failed state and loads again on retry", async () => {
    const search = vi
      .spyOn(filesApi, "searchLinkableEvents")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ events: [DENTIST], nextCursor: null });
    renderPicker();

    expect(await screen.findByRole("alert")).toHaveTextContent("Events could not be loaded");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await screen.findByTestId("link-picker-row-e1");
    expect(search).toHaveBeenCalledTimes(2);
  });

  it("loads more events when a next page exists", async () => {
    const search = vi
      .spyOn(filesApi, "searchLinkableEvents")
      .mockResolvedValueOnce({ events: [DENTIST], nextCursor: "next" })
      .mockResolvedValueOnce({ events: [LUNCH], nextCursor: null });
    renderPicker();

    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));

    await screen.findByTestId("link-picker-row-e2");
    expect(search).toHaveBeenLastCalledWith({ query: "", limit: 25, cursor: "next" });
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });

  it("keeps the events and offers a retry when the next page cannot be loaded", async () => {
    vi.spyOn(filesApi, "searchLinkableEvents")
      .mockResolvedValueOnce({ events: [DENTIST], nextCursor: "next" })
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ events: [LUNCH], nextCursor: null });
    renderPicker();

    fireEvent.click(await screen.findByRole("button", { name: "Load more" }));

    expect(await screen.findByTestId("link-picker-load-more-failed")).toHaveTextContent(
      "Events could not be loaded",
    );
    expect(screen.getByTestId("link-picker-row-e1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    await screen.findByTestId("link-picker-row-e2");
    expect(screen.queryByTestId("link-picker-load-more-failed")).toBeNull();
  });

  it.each([404, 409])(
    "keeps the dialog open with a fixed message for a %s answer and never shows the title in it",
    async (status) => {
      listEvents([DENTIST]);
      vi.spyOn(webRelationsClient, "createCrossEntityLink").mockRejectedValue(
        new ApiError(status, "CODE", DENTIST_TITLE),
      );
      const { onLinked, onClose } = renderPicker();

      fireEvent.click(await screen.findByRole("button", { name: new RegExp(DENTIST_TITLE) }));

      const alert = await screen.findByTestId("link-picker-error");
      expect(alert).toHaveTextContent("That item can no longer be found.");
      expect(alert).not.toHaveTextContent(DENTIST_TITLE);
      expect(onLinked).not.toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();
    },
  );

  it("shows the generic message for another failure and lets the person pick again", async () => {
    listEvents([DENTIST]);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({} as never);
    const { onLinked } = renderPicker();

    fireEvent.click(await screen.findByRole("button", { name: new RegExp(DENTIST_TITLE) }));
    expect(await screen.findByTestId("link-picker-error")).toHaveTextContent(
      "Could not link. Try again.",
    );
    fireEvent.click(screen.getByRole("button", { name: new RegExp(DENTIST_TITLE) }));

    await waitFor(() => expect(onLinked).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("closes without linking when cancelled", async () => {
    listEvents([DENTIST]);
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const { onClose } = renderPicker();
    await screen.findByTestId("link-picker-row-e1");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(create).not.toHaveBeenCalled();
  });
});

describe("LinkPicker with several target types", () => {
  const renderWithTypes = (
    targetTypes: LinkPickerProps["targetTypes"],
    subject: LinkPickerProps["subject"] = { type: "file", id: FILE_ID },
  ) => {
    const onLinked = vi.fn();
    render(
      <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
        <LinkPicker
          subject={subject}
          targetTypes={targetTypes}
          familyId={FAMILY_ID}
          linkedIdsByType={{
            "calendar-event": new Set(),
            file: new Set(),
            note: new Set(),
          }}
          onLinked={onLinked}
          onClose={vi.fn()}
        />
      </ToastContext.Provider>,
    );
    return { onLinked };
  };

  it("offers a type switch with exactly the given types", () => {
    listEvents([DENTIST]);
    renderWithTypes(["calendar-event", "file"]);

    expect(screen.getByTestId("segmented-option-calendar-event")).toBeInTheDocument();
    expect(screen.getByTestId("segmented-option-file")).toBeInTheDocument();
    expect(screen.queryByTestId("segmented-option-note")).not.toBeInTheDocument();
  });

  it("offers no type switch when only one type is given", async () => {
    listEvents([DENTIST]);
    renderWithTypes(["calendar-event"]);

    await screen.findByTestId("link-picker-row-e1");
    expect(screen.queryByRole("group", { name: "Type of item to link" })).not.toBeInTheDocument();
  });

  it("does not offer the subject itself in the list of its own type", async () => {
    listEvents([DENTIST, LUNCH]);
    renderWithTypes(["calendar-event", "file"], { type: "calendar-event", id: "e1" });

    await screen.findByTestId("link-picker-row-e2");
    expect(screen.queryByTestId("link-picker-row-e1")).not.toBeInTheDocument();
  });

  it("shows the list of the chosen type and clears the search text", async () => {
    listEvents([DENTIST]);
    vi.spyOn(filesApi, "listDrives").mockResolvedValue([]);
    renderWithTypes(["calendar-event", "file"]);
    fireEvent.change(await screen.findByTestId("link-picker-search"), {
      target: { value: "Den" },
    });

    fireEvent.click(screen.getByTestId("segmented-option-file"));

    expect(screen.getByTestId("segmented-option-file")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("link-picker-search")).toHaveValue("");
    expect(screen.queryByTestId("link-picker-row-e1")).not.toBeInTheDocument();
  });
});
