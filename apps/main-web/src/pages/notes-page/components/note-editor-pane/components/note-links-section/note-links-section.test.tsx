// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { EntityLinkItem } from "@offgrid/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "../../../../../../files/files-api.js";
import type { RemoveLinkTarget } from "../../../../../../files/types.js";
import { ToastContext } from "../../../../../../toasts/toast-context.js";
import { NoteLinksSection } from "./note-links-section.js";
import type { NoteLinkAction, NoteLinksSectionProps } from "./types.js";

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

const renderSection = (overrides: Partial<NoteLinksSectionProps> = {}) =>
  render(
    <ToastContext.Provider value={{ showToast: vi.fn(() => "toast-1"), dismissToast: vi.fn() }}>
      <NoteLinksSection
        status="ready"
        items={[]}
        variant="full"
        retry={vi.fn()}
        removeTarget={null}
        familyId={null}
        cancelRemove={vi.fn()}
        onRemoved={vi.fn()}
        linkAction={null}
        {...overrides}
      />
    </ToastContext.Provider>,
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
  it("offers Add link when the note can be edited", () => {
    renderSection({ linkAction: LINK_ACTION });

    expect(screen.getByTestId("note-links-add")).toHaveAccessibleName("Add link");
  });

  it("hides Add link when the note is read only", () => {
    renderSection({ linkAction: null });

    expect(screen.queryByTestId("note-links-add")).not.toBeInTheDocument();
  });

  it("hides Add link while the links are loading", () => {
    renderSection({ status: "loading", linkAction: LINK_ACTION });

    expect(screen.queryByTestId("note-links-add")).not.toBeInTheDocument();
  });

  it("asks whether to link a file or an event before the picker opens", () => {
    renderSection({ linkAction: LINK_ACTION });

    fireEvent.click(screen.getByTestId("note-links-add"));

    expect(screen.getByTestId("note-link-chooser")).toBeInTheDocument();
    expect(screen.getByTestId("note-link-choose-file")).toHaveTextContent("Link a file");
    expect(screen.getByTestId("note-link-choose-event")).toHaveTextContent("Link an event");
    expect(screen.queryByTestId("link-picker")).not.toBeInTheDocument();
  });

  it("opens the file picker for the note when a file is chosen", async () => {
    vi.spyOn(filesApi, "listDrives").mockResolvedValue([]);
    renderSection({ linkAction: LINK_ACTION });

    fireEvent.click(screen.getByTestId("note-links-add"));
    fireEvent.click(screen.getByTestId("note-link-choose-file"));

    expect(await screen.findByTestId("link-picker")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Link a file" })).toBeInTheDocument();
    expect(screen.queryByTestId("note-link-chooser")).not.toBeInTheDocument();
  });

  it("closes the chooser without opening a picker when cancelled", () => {
    renderSection({ linkAction: LINK_ACTION });

    fireEvent.click(screen.getByTestId("note-links-add"));
    fireEvent.click(screen.getByTestId("note-link-chooser-cancel"));

    expect(screen.queryByTestId("note-link-chooser")).not.toBeInTheDocument();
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

  it("asks for confirmation naming the link when a removal is requested", () => {
    renderSection({ items: [FILE_ITEM], removeTarget: REMOVE_TARGET });

    expect(screen.getByRole("dialog", { name: "Remove link?" })).toHaveTextContent("Plan.pdf");
  });

  it("reports the removal after the confirmation", async () => {
    vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const onRemoved = vi.fn();
    renderSection({ items: [FILE_ITEM], removeTarget: REMOVE_TARGET, onRemoved });

    fireEvent.click(screen.getByTestId("remove-link-confirm"));

    await waitFor(() => expect(onRemoved).toHaveBeenCalledOnce());
  });

  it("closes the confirmation without removing when cancelled", () => {
    const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const cancelRemove = vi.fn();
    renderSection({ items: [FILE_ITEM], removeTarget: REMOVE_TARGET, cancelRemove });

    fireEvent.click(screen.getByTestId("remove-link-cancel"));

    expect(cancelRemove).toHaveBeenCalledOnce();
    expect(removeLink).not.toHaveBeenCalled();
  });
});
