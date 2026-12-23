// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FileLink, FileLinksState } from "../../../../files/types.js";
import { webCalendarClient, webRelationsClient } from "../../../../api/web-api-client.js";
import * as filesApi from "../../../../files/files-api.js";
import { ToastContext } from "../../../../toasts/toast-context.js";
import type { FileEntry } from "../../../../files/types.js";
import { FileLinks } from "./file-links.js";

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];

const withToasts = (children: ReactNode) => (
  <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
    {children}
  </ToastContext.Provider>
);

const eventLink = (id: string, eventId: string, title: string) =>
  ({ id, end: { type: "calendar-event", id: eventId, title } }) as unknown as FileLink;

const fileLink = (id: string, title: string) =>
  ({ id, end: { type: "file", id: `${id}-end`, title, isFolder: false } }) as unknown as FileLink;

const linksState = (overrides: Partial<FileLinksState>): FileLinksState => ({
  links: [],
  status: "ready",
  errorTextId: null,
  refresh: vi.fn(() => Promise.resolve()),
  refreshQuietly: vi.fn(() => Promise.resolve()),
  ...overrides,
});

describe("FileLinks", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("shows the empty message when the file has no links", () => {
    render(
      <FileLinks
        mode="edit"
        links={linksState({})}
        variant="compact"
        fileId={FILE_ID}
        familyId={null}
        onOpenEvent={vi.fn()}
        onOpenNote={vi.fn()}
        onOpenList={vi.fn()}
      />,
    );

    expect(screen.getByTestId("file-links-empty")).toHaveTextContent("No linked items yet");
  });

  it("shows a skeleton while the links load", () => {
    render(
      <FileLinks
        mode="edit"
        links={linksState({ status: "loading" })}
        variant="compact"
        fileId={FILE_ID}
        familyId={null}
        onOpenEvent={vi.fn()}
        onOpenNote={vi.fn()}
        onOpenList={vi.fn()}
      />,
    );

    expect(screen.queryByTestId("file-links")).toBeNull();
    expect(screen.getByTestId("file-links-skeleton")).toBeInTheDocument();
  });

  it("shows the failure message and retries when asked", () => {
    const refresh = vi.fn(() => Promise.resolve());
    render(
      <FileLinks
        mode="edit"
        links={linksState({ status: "failed", refresh })}
        variant="full"
        fileId={FILE_ID}
        familyId={null}
        onOpenEvent={vi.fn()}
        onOpenNote={vi.fn()}
        onOpenList={vi.fn()}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("The links could not be loaded.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("lists the linked events and files in named groups", () => {
    render(
      <FileLinks
        mode="edit"
        links={linksState({
          links: [eventLink("l1", "e1", "Dentist"), fileLink("l2", "Plan.pdf")],
        })}
        variant="full"
        fileId={FILE_ID}
        familyId={null}
        onOpenEvent={vi.fn()}
        onOpenNote={vi.fn()}
        onOpenList={vi.fn()}
      />,
    );

    expect(screen.getByTestId("file-links")).toHaveAccessibleName("Links");
    expect(screen.getByRole("list", { name: "Event" })).toHaveTextContent("Dentist");
    expect(screen.getByRole("list", { name: "File" })).toHaveTextContent("Plan.pdf");
  });

  it("opens the event when its row is activated, and leaves file rows without an action", () => {
    const openEvent = vi.fn();
    render(
      <FileLinks
        mode="edit"
        links={linksState({
          links: [eventLink("l1", "e1", "Dentist"), fileLink("l2", "Plan.pdf")],
        })}
        variant="compact"
        fileId={FILE_ID}
        familyId={null}
        onOpenEvent={openEvent}
        onOpenNote={vi.fn()}
        onOpenList={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Dentist, Event" }));

    expect(openEvent).toHaveBeenCalledWith("e1");
    expect(screen.queryByRole("button", { name: "Plan.pdf, File" })).toBeNull();
  });

  it("offers to link an item when the file has no links", () => {
    render(
      withToasts(
        <FileLinks
          mode="edit"
          links={linksState({})}
          variant="compact"
          fileId={FILE_ID}
          familyId={null}
          onOpenEvent={vi.fn()}
          onOpenNote={vi.fn()}
          onOpenList={vi.fn()}
        />,
      ),
    );

    expect(screen.getByTestId("file-links-empty")).toContainElement(
      screen.getByRole("button", { name: "Link an entity" }),
    );
  });

  it("offers to link an item above the list when the file has links", () => {
    render(
      withToasts(
        <FileLinks
          mode="edit"
          links={linksState({ links: [fileLink("l2", "Plan.pdf")] })}
          variant="full"
          fileId={FILE_ID}
          familyId={null}
          onOpenEvent={vi.fn()}
          onOpenNote={vi.fn()}
          onOpenList={vi.fn()}
        />,
      ),
    );

    expect(screen.getByTestId("file-links")).toContainElement(
      screen.getByRole("button", { name: "Link an entity" }),
    );
  });

  it("does not offer to link an item while the drive of the file is unknown", () => {
    render(
      withToasts(
        <FileLinks
          mode="edit"
          links={linksState({})}
          variant="compact"
          fileId={FILE_ID}
          familyId={undefined}
          onOpenEvent={vi.fn()}
          onOpenNote={vi.fn()}
          onOpenList={vi.fn()}
        />,
      ),
    );

    expect(screen.queryByRole("button", { name: "Link an entity" })).toBeNull();
  });

  it("offers one Link an entity control when the file has a drive", () => {
    render(
      withToasts(
        <FileLinks
          mode="edit"
          links={linksState({})}
          variant="compact"
          fileId={FILE_ID}
          familyId={null}
          onOpenEvent={vi.fn()}
          onOpenNote={vi.fn()}
          onOpenList={vi.fn()}
        />,
      ),
    );

    expect(screen.getByTestId("file-links-add")).toBeInTheDocument();
    expect(screen.queryByTestId("file-links-add-event")).toBeNull();
    expect(screen.queryByTestId("file-links-add-note")).toBeNull();
  });

  it("does not offer to link an entity while the drive of the file is unknown", () => {
    render(
      withToasts(
        <FileLinks
          mode="edit"
          links={linksState({})}
          variant="compact"
          fileId={FILE_ID}
          familyId={undefined}
          onOpenEvent={vi.fn()}
          onOpenNote={vi.fn()}
          onOpenList={vi.fn()}
        />,
      ),
    );

    expect(screen.queryByTestId("file-links-add")).toBeNull();
  });

  it("opens the event picker from the button and refreshes the links after a link", async () => {
    vi.spyOn(webCalendarClient, "getTimeZone").mockResolvedValue({ timeZone: "UTC", isSet: true });
    vi.spyOn(filesApi, "searchLinkableEvents").mockResolvedValue({
      events: [
        {
          id: "e1",
          title: "Dentist",
          startsAt: "2026-11-20T09:00:00.000Z",
          isAllDay: false,
          startDate: null,
          calendarName: "Home",
          calendarColor: "blue",
        },
      ] as never,
      nextCursor: null,
    });
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({} as never);
    const refreshQuietly = vi.fn(() => Promise.resolve());
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
    render(
      withToasts(
        <FileLinks
          mode="edit"
          links={linksState({ refreshQuietly })}
          variant="full"
          fileId={FILE_ID}
          familyId={null}
          onOpenEvent={vi.fn()}
          onOpenNote={vi.fn()}
          onOpenList={vi.fn()}
        />,
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: "Link an entity" }));
    fireEvent.click(await screen.findByRole("button", { name: /^Dentist/ }));

    await waitFor(() => expect(refreshQuietly).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith(
      { sourceType: "file", sourceId: FILE_ID, targetType: "calendar-event", targetId: "e1" },
      undefined,
    );
    expect(screen.queryByTestId("link-picker")).toBeNull();
  });

  describe("removing a link", () => {
    const removableLink = { ...eventLink("l1", "e1", "Dentist"), canRemove: true } as FileLink;
    const lockedLink = { ...fileLink("l2", "Plan.pdf"), canRemove: false } as FileLink;
    const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b";

    const renderLinks = (links: FileLink[], refreshQuietly = vi.fn(() => Promise.resolve())) => {
      render(
        withToasts(
          <FileLinks
            mode="edit"
            links={linksState({ links, refreshQuietly })}
            variant="full"
            fileId={FILE_ID}
            familyId={FAMILY_ID as never}
            onOpenEvent={vi.fn()}
            onOpenNote={vi.fn()}
            onOpenList={vi.fn()}
          />,
        ),
      );
      return refreshQuietly;
    };

    const openConfirmation = () => {
      fireEvent.click(screen.getByTestId("entity-link-menu-trigger"));
      fireEvent.click(screen.getByTestId("entity-link-remove-action"));
    };

    beforeEach(() => {
      HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
        this.setAttribute("open", "");
      };
      HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
      };
    });

    it("shows a menu only on the links the caller can remove", () => {
      renderLinks([removableLink, lockedLink]);

      expect(screen.getAllByTestId("entity-link-menu-trigger")).toHaveLength(1);
    });

    it("shows no menu, no add control and no confirmation in view mode", () => {
      render(
        withToasts(
          <FileLinks
            mode="view"
            links={linksState({ links: [removableLink, lockedLink] })}
            variant="full"
            fileId={FILE_ID}
            familyId={FAMILY_ID as never}
            onOpenEvent={vi.fn()}
            onOpenNote={vi.fn()}
            onOpenList={vi.fn()}
          />,
        ),
      );

      expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Link an entity" })).not.toBeInTheDocument();
      expect(screen.getByText("Dentist")).toBeInTheDocument();
    });

    it("removes the link with the family of the drive and refreshes the list", async () => {
      const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
      const refreshQuietly = renderLinks([removableLink]);

      openConfirmation();
      fireEvent.click(screen.getByTestId("remove-link-confirm"));

      await waitFor(() => expect(refreshQuietly).toHaveBeenCalledTimes(1));
      expect(removeLink).toHaveBeenCalledWith("l1", FAMILY_ID);
      expect(screen.queryByTestId("remove-link-dialog")).toBeNull();
    });

    it("calls nothing when the confirmation is cancelled", () => {
      const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
      const refreshQuietly = renderLinks([removableLink]);

      openConfirmation();
      fireEvent.click(screen.getByTestId("remove-link-cancel"));

      expect(removeLink).not.toHaveBeenCalled();
      expect(refreshQuietly).not.toHaveBeenCalled();
      expect(screen.queryByTestId("remove-link-dialog")).toBeNull();
    });

    it("offers no menu while the drive of the file is unknown", () => {
      render(
        withToasts(
          <FileLinks
            mode="edit"
            links={linksState({ links: [removableLink] })}
            variant="full"
            fileId={FILE_ID}
            familyId={undefined}
            onOpenEvent={vi.fn()}
            onOpenNote={vi.fn()}
            onOpenList={vi.fn()}
          />,
        ),
      );

      expect(screen.queryByTestId("entity-link-menu-trigger")).toBeNull();
    });
  });
});
