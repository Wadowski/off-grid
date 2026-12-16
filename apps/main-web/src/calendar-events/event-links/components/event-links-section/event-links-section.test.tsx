// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "../../../../files/files-api.js";
import type { EntityLinkItem } from "@offgrid/ui";
import type {
  EventLinkAction,
  EventLinksSectionEditProps,
  EventLinksSectionViewProps,
} from "./types.js";
import { EventLinksSection } from "./event-links-section.js";

const FILE_ITEM: EntityLinkItem = {
  id: "item-file",
  entityType: "file",
  isFolder: false,
  title: "Plan.pdf",
  onActivate: vi.fn(),
};
const FOLDER_ITEM: EntityLinkItem = {
  id: "item-folder",
  entityType: "file",
  isFolder: true,
  title: "Taxes",
  onActivate: vi.fn(),
};
const EVENT_ITEM: EntityLinkItem = {
  id: "item-event",
  entityType: "calendar-event",
  title: "Checkup",
  onActivate: vi.fn(),
};

const LINK_ACTION: EventLinkAction = {
  eventId: "3c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f" as EventLinkAction["eventId"],
  eventFamilyId: null,
  linkedEventIds: new Set(),
  linkedFileIds: new Set(),
  linkedNoteIds: new Set(),
  onLinked: vi.fn(),
};

const renderSection = (overrides: Partial<EventLinksSectionViewProps> = {}) =>
  render(
    <EventLinksSection
      mode="view"
      status="ready"
      items={[]}
      variant="full"
      retry={vi.fn()}
      {...overrides}
    />,
  );

const renderEditSection = (overrides: Partial<EventLinksSectionEditProps> = {}) =>
  render(
    <EventLinksSection
      mode="edit"
      status="ready"
      items={[]}
      variant="full"
      retry={vi.fn()}
      linkAction={LINK_ACTION}
      removeAction={null}
      {...overrides}
    />,
  );

describe("EventLinksSection", () => {
  afterEach(() => cleanup());

  it("shows the linked items heading", () => {
    renderSection();

    expect(screen.getByTestId("event-links-section")).toHaveAccessibleName("Linked items");
  });

  it("says that no linked items exist when the event has none", () => {
    renderSection();

    expect(screen.getByTestId("event-links-empty")).toHaveTextContent("No linked items yet");
  });

  it("shows a skeleton while the links are loading", async () => {
    renderSection({ status: "loading" });

    expect(await screen.findByTestId("event-links-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByTestId("event-links-empty")).not.toBeInTheDocument();
  });

  it("shows an alert with a retry that asks for the links again when they cannot be loaded", () => {
    const retry = vi.fn();
    renderSection({ status: "failed", retry });

    expect(screen.getByRole("alert")).toHaveTextContent("Links could not be loaded");
    fireEvent.click(screen.getByTestId("event-links-retry"));

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("groups the files and the event of the event under their own headings", () => {
    renderSection({ items: [FILE_ITEM, FOLDER_ITEM, EVENT_ITEM] });

    const list = screen.getByTestId("entity-link-list");
    expect(within(list).getByText("Files")).toBeInTheDocument();
    expect(within(list).getByText("Event")).toBeInTheDocument();
    expect(within(list).getByRole("button", { name: "Plan.pdf, File" })).toBeInTheDocument();
    expect(within(list).getByRole("button", { name: "Taxes, Folder" })).toBeInTheDocument();
    expect(within(list).getByRole("button", { name: "Checkup, Event" })).toBeInTheDocument();
  });

  it("shows the number of links as a pill beside the heading", () => {
    renderSection({ items: [FILE_ITEM, FOLDER_ITEM, EVENT_ITEM] });

    expect(screen.getByTestId("count-pill")).toHaveTextContent("3");
    expect(screen.getByText("Linked items").nextElementSibling).toBe(
      screen.getByTestId("count-pill"),
    );
  });

  it("shows no count pill while the links are empty", () => {
    renderSection();

    expect(screen.queryByTestId("count-pill")).not.toBeInTheDocument();
  });

  it("does not show the empty text when there are links", () => {
    renderSection({ items: [FILE_ITEM] });

    expect(screen.queryByTestId("event-links-empty")).not.toBeInTheDocument();
  });

  it("activates a row when it is clicked", () => {
    const onActivate = vi.fn();
    renderSection({ items: [{ ...FILE_ITEM, onActivate }] });

    fireEvent.click(screen.getByRole("button", { name: "Plan.pdf, File" }));

    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it("renders the compact variant on the phone page", () => {
    renderSection({ items: [FILE_ITEM], variant: "compact" });

    expect(screen.getByTestId("entity-link-list")).toBeInTheDocument();
  });

  it("offers the Link an entity control in the empty state when linking is allowed", () => {
    renderEditSection();

    expect(screen.getByTestId("event-links-empty")).toBeInTheDocument();
    expect(screen.getByTestId("event-links-add")).toBeInTheDocument();
  });

  it("offers the Link an entity control below the links when linking is allowed", () => {
    renderEditSection({ items: [FILE_ITEM] });

    expect(screen.getByTestId("event-links-add")).toBeInTheDocument();
  });

  it("offers one Link an entity control and no per-type control when linking is allowed", () => {
    renderEditSection({ items: [FILE_ITEM] });

    expect(screen.getAllByRole("button", { name: "Link an entity" })).toHaveLength(1);
    expect(screen.queryByTestId("event-links-add-note")).not.toBeInTheDocument();
    expect(screen.queryByTestId("event-links-add-file")).not.toBeInTheDocument();
  });

  it("hides the Link an entity control when linking is not allowed", () => {
    renderSection({ items: [FILE_ITEM] });

    expect(screen.queryByTestId("event-links-add")).not.toBeInTheDocument();
  });

  it("hides the Link an entity control while the links are loading", () => {
    renderEditSection({ status: "loading" });

    expect(screen.queryByTestId("event-links-add")).not.toBeInTheDocument();
  });

  it("hides the Link an entity control when the links cannot be loaded", () => {
    renderEditSection({ status: "failed" });

    expect(screen.queryByTestId("event-links-add")).not.toBeInTheDocument();
  });

  describe("removing a link", () => {
    const REMOVABLE_ITEM: EntityLinkItem = { ...FILE_ITEM, onRemove: vi.fn() };

    beforeEach(() => {
      HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
        this.setAttribute("open", "");
      };
      HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
      };
    });

    it("shows no menu and no confirmation in view mode even when a row can be removed", () => {
      renderSection({ items: [REMOVABLE_ITEM] });

      expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
      expect(screen.queryByRole("dialog", { name: "Remove link?" })).not.toBeInTheDocument();
    });

    it("shows a menu on a removable row and none on the others", () => {
      renderEditSection({ items: [REMOVABLE_ITEM, EVENT_ITEM] });

      expect(screen.getAllByTestId("entity-link-menu-trigger")).toHaveLength(1);
    });

    it("asks for confirmation naming the link when a removal is requested", () => {
      renderEditSection({
        items: [REMOVABLE_ITEM],
        removeAction: {
          target: { id: "l1" as never, title: "Plan.pdf" },
          familyId: null,
          onCancel: vi.fn(),
          onRemoved: vi.fn(),
        },
      });

      expect(screen.getByRole("dialog", { name: "Remove link?" })).toHaveTextContent("Plan.pdf");
    });

    it("removes the link and reports it after the confirmation", async () => {
      const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
      const onRemoved = vi.fn();
      renderEditSection({
        items: [REMOVABLE_ITEM],
        removeAction: {
          target: { id: "l1" as never, title: "Plan.pdf" },
          familyId: null,
          onCancel: vi.fn(),
          onRemoved,
        },
      });

      fireEvent.click(screen.getByTestId("remove-link-confirm"));

      await waitFor(() => expect(onRemoved).toHaveBeenCalledOnce());
      expect(removeLink).toHaveBeenCalledWith("l1", null);
    });

    it("calls nothing when the confirmation is cancelled", () => {
      const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
      const onCancel = vi.fn();
      renderEditSection({
        items: [REMOVABLE_ITEM],
        removeAction: {
          target: { id: "l1" as never, title: "Plan.pdf" },
          familyId: null,
          onCancel,
          onRemoved: vi.fn(),
        },
      });

      fireEvent.click(screen.getByTestId("remove-link-cancel"));

      expect(onCancel).toHaveBeenCalledOnce();
      expect(removeLink).not.toHaveBeenCalled();
    });
  });
});
