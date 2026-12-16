// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { EntityLinkItem } from "@offgrid/ui";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "../../../../../../files/files-api.js";
import type { RemoveLinkTarget } from "../../../../../../files/types.js";
import { ToastContext } from "../../../../../../toasts/toast-context.js";
import { NoteLinksSection } from "./note-links-section.js";
import type {
  NoteLinkAction,
  NoteLinksSectionEditProps,
  NoteLinksSectionViewProps,
} from "./types.js";

const FILE_ITEM: EntityLinkItem = {
  id: "item-file",
  entityType: "file",
  isFolder: false,
  title: "Plan.pdf",
  onActivate: vi.fn(),
};

const LINK_ACTION: NoteLinkAction = {
  noteId: "note-1",
  familyId: null,
  linkedFileIds: new Set(),
  linkedEventIds: new Set(),
  onLinked: vi.fn(),
};

const REMOVE_TARGET: RemoveLinkTarget = {
  id: "link-1" as RemoveLinkTarget["id"],
  title: "Plan.pdf",
};

const renderWithToast = (section: ReactElement) =>
  render(
    <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
      {section}
    </ToastContext.Provider>,
  );

const renderSection = (overrides: Partial<NoteLinksSectionViewProps> = {}) =>
  renderWithToast(
    <NoteLinksSection
      mode="view"
      status="ready"
      items={[]}
      variant="full"
      retry={vi.fn()}
      {...overrides}
    />,
  );

const renderEditSection = (overrides: Partial<NoteLinksSectionEditProps> = {}) =>
  renderWithToast(
    <NoteLinksSection
      mode="edit"
      status="ready"
      items={[]}
      variant="full"
      retry={vi.fn()}
      removeTarget={null}
      familyId={null}
      cancelRemove={vi.fn()}
      onRemoved={vi.fn()}
      linkAction={LINK_ACTION}
      {...overrides}
    />,
  );

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("NoteLinksSection", () => {
  it("offers one Link an entity control when the note can be edited", () => {
    renderEditSection();

    expect(screen.getByTestId("note-links-add")).toHaveAccessibleName("Link an entity");
  });

  it("hides Link an entity when the note is read only", () => {
    renderSection({ items: [FILE_ITEM] });

    expect(screen.queryByTestId("note-links-add")).not.toBeInTheDocument();
  });

  it("hides Link an entity while the links are loading", () => {
    renderEditSection({ status: "loading" });

    expect(screen.queryByTestId("note-links-add")).not.toBeInTheDocument();
  });

  it("opens the picker on the event and file types only, with the event type first", () => {
    renderEditSection();

    fireEvent.click(screen.getByTestId("note-links-add"));

    expect(screen.getByRole("dialog", { name: "Link an entity" })).toBeInTheDocument();
    expect(screen.getByTestId("segmented-option-calendar-event")).toBeInTheDocument();
    expect(screen.getByTestId("segmented-option-file")).toBeInTheDocument();
    expect(screen.queryByTestId("segmented-option-note")).not.toBeInTheDocument();
  });

  it("closes the picker when cancelled", () => {
    renderEditSection();

    fireEvent.click(screen.getByTestId("note-links-add"));
    fireEvent.click(screen.getByTestId("link-picker-cancel"));

    expect(screen.queryByTestId("link-picker")).not.toBeInTheDocument();
  });

  it("is labelled by its heading", () => {
    renderSection();

    expect(screen.getByTestId("note-links-section")).toHaveAccessibleName("Linked items");
  });

  it("says that nothing is linked when the note has no links", () => {
    renderSection();

    expect(screen.getByTestId("note-links-empty")).toHaveTextContent(
      "Nothing is linked to this note yet.",
    );
  });

  it("shows a skeleton while the links are loading", async () => {
    renderSection({ status: "loading" });

    expect(await screen.findByTestId("note-links-skeleton")).toBeInTheDocument();
    expect(screen.queryByTestId("note-links-empty")).not.toBeInTheDocument();
  });

  it("shows an alert with a retry when the links cannot be loaded", () => {
    const retry = vi.fn();
    renderSection({ status: "failed", retry });

    expect(screen.getByRole("alert")).toHaveTextContent("Could not load the links.");
    fireEvent.click(screen.getByTestId("note-links-retry"));

    expect(retry).toHaveBeenCalledOnce();
  });

  it("lists the links with a count", () => {
    renderSection({ items: [FILE_ITEM] });

    expect(screen.getByRole("button", { name: "Plan.pdf, File" })).toBeInTheDocument();
    expect(screen.getByTestId("count-pill")).toHaveTextContent("1");
  });

  it("shows no menu and no confirmation in view mode even when a row can be removed", () => {
    renderSection({ items: [{ ...FILE_ITEM, onRemove: vi.fn() }] });

    expect(screen.queryByTestId("entity-link-menu-trigger")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Remove link?" })).not.toBeInTheDocument();
  });

  it("asks for confirmation naming the link when a removal is requested", () => {
    renderEditSection({ items: [FILE_ITEM], removeTarget: REMOVE_TARGET });

    expect(screen.getByRole("dialog", { name: "Remove link?" })).toHaveTextContent("Plan.pdf");
  });

  it("reports the removal after the confirmation", async () => {
    vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const onRemoved = vi.fn();
    renderEditSection({ items: [FILE_ITEM], removeTarget: REMOVE_TARGET, onRemoved });

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    await waitFor(() => expect(onRemoved).toHaveBeenCalledOnce());
  });

  it("closes the confirmation without removing when cancelled", () => {
    const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const cancelRemove = vi.fn();
    renderEditSection({ items: [FILE_ITEM], removeTarget: REMOVE_TARGET, cancelRemove });

    fireEvent.click(screen.getByTestId("remove-link-cancel"));

    expect(cancelRemove).toHaveBeenCalledOnce();
    expect(removeLink).not.toHaveBeenCalled();
  });
});
