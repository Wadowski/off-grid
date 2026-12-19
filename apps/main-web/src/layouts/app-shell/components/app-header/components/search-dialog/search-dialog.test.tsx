// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  listDrives,
  searchFiles,
  searchLinkableEvents,
} from "../../../../../../files/files-api.js";
import { searchListHits } from "../../../../../../lists/search-list-hits.js";
import { searchNoteHits } from "../../../../../../notes/search-note-hits.js";
import { SearchDialog } from "./search-dialog.js";

vi.mock("../../../../../../files/files-api.js", () => ({
  listDrives: vi.fn(),
  searchFiles: vi.fn(),
  searchLinkableEvents: vi.fn(),
}));

vi.mock("../../../../../../notes/search-note-hits.js", () => ({
  searchNoteHits: vi.fn(),
}));

vi.mock("../../../../../../lists/search-list-hits.js", () => ({
  searchListHits: vi.fn(),
}));

const originalShowModal = HTMLDialogElement.prototype.showModal;
const originalClose = HTMLDialogElement.prototype.close;

const renderSearchDialog = (onClose = vi.fn()) =>
  render(
    <MemoryRouter>
      <SearchDialog onClose={onClose} />
    </MemoryRouter>,
  );

const searchFieldOf = (): HTMLInputElement =>
  screen.getByRole("combobox", {
    name: "Search events, notes, files and lists",
  }) as HTMLInputElement;

const DRIVE = { id: "drive-1", name: "Family", familyId: "family-1" };

const EVENT_HIT = {
  id: "event-1",
  calendarId: "calendar-1",
  title: "Dentist visit",
  location: null,
  description: null,
  isAllDay: false,
  startsAt: "2026-12-12T10:00:00.000Z",
  endsAt: "2026-12-12T11:00:00.000Z",
  startDate: null,
  endDate: null,
  readOnly: false,
  calendarName: "Family",
  calendarColor: "#2563eb",
};

const FILE_HIT = {
  id: "file-1",
  driveId: "drive-1",
  name: "dentist-invoice.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 1200,
  updatedAt: "2026-12-01T10:00:00.000Z",
};

const NOTE_HIT = {
  id: "note-1",
  ownerUserId: "user-1",
  ownerFamilyId: null,
  folderId: null,
  title: "Dentist questions",
  excerpt: "Ask about the crown",
  archived: false,
  deletedAt: null,
  access: "manage",
  shared: false,
};

const mockNoLists = (): void => {
  vi.mocked(searchListHits).mockResolvedValue({ items: [], hasMore: false });
};

const mockNoNotes = (): void => {
  vi.mocked(searchNoteHits).mockResolvedValue({ items: [], nextCursor: null, total: 0 } as never);
  mockNoLists();
};

const mockResults = (): void => {
  vi.mocked(listDrives).mockResolvedValue([DRIVE] as never);
  vi.mocked(searchLinkableEvents).mockResolvedValue({
    events: [EVENT_HIT],
    nextCursor: null,
  } as never);
  vi.mocked(searchFiles).mockResolvedValue({ items: [FILE_HIT], nextCursor: null } as never);
  mockNoNotes();
};

describe("SearchDialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute("open");
    };
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
    vi.restoreAllMocks();
  });

  it("searches events and files for the query and groups the results", async () => {
    mockResults();
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(await screen.findByText("Dentist visit")).toBeInTheDocument();
    expect(screen.getByText("dentist-invoice.pdf")).toBeInTheDocument();
    expect(screen.getByTestId("search-results")).toHaveAttribute("role", "tabpanel");
    expect(screen.getAllByRole("listbox").length).toBeGreaterThan(0);
  });

  it("sends no search for a blank query", async () => {
    mockResults();
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "   " } });

    await waitFor(() => expect(screen.getByTestId("search-dialog-hint")).toBeInTheDocument());
    expect(searchLinkableEvents).not.toHaveBeenCalled();
    expect(listDrives).not.toHaveBeenCalled();
  });

  it("moves the highlight with the arrow keys and closes the dialog on Enter", async () => {
    mockResults();
    const closeSpy = vi.spyOn(HTMLDialogElement.prototype, "close");
    renderSearchDialog();
    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });
    const firstRow = await screen.findByText("Dentist visit");
    await screen.findByText(FILE_HIT.name);
    const optionIds = screen.getAllByRole("option").map((option) => option.id);

    expect(searchFieldOf()).toHaveAttribute("aria-activedescendant", optionIds[0]);
    fireEvent.keyDown(searchFieldOf(), { key: "ArrowDown" });
    expect(searchFieldOf()).toHaveAttribute("aria-activedescendant", optionIds[1]);
    fireEvent.keyDown(searchFieldOf(), { key: "Enter" });

    expect(firstRow).toBeInTheDocument();
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state when no source has a match", async () => {
    vi.mocked(listDrives).mockResolvedValue([DRIVE] as never);
    vi.mocked(searchLinkableEvents).mockResolvedValue({ events: [], nextCursor: null } as never);
    vi.mocked(searchFiles).mockResolvedValue({ items: [], nextCursor: null } as never);
    mockNoNotes();
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "nothing" } });

    expect(await screen.findByTestId("search-empty-state")).toBeInTheDocument();
  });

  it("shows an error for the failing source without hiding the other one", async () => {
    mockResults();
    vi.mocked(searchFiles).mockRejectedValue(new Error("unavailable"));
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(await screen.findByText("Dentist visit")).toBeInTheDocument();
    expect(await screen.findByTestId("search-group-error")).toHaveTextContent(
      "Could not search files",
    );
  });

  it("lists matching notes in a Notes group with the excerpt as subtitle", async () => {
    mockResults();
    vi.mocked(searchNoteHits).mockResolvedValue({
      items: [NOTE_HIT],
      nextCursor: null,
      total: 1,
    } as never);
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(await screen.findByText("Dentist questions")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Notes" })).toBeInTheDocument();
    expect(screen.getByText("Ask about the crown")).toBeInTheDocument();
  });

  it("shows a Notes error when the notes search fails and keeps the other groups", async () => {
    mockResults();
    vi.mocked(searchNoteHits).mockRejectedValue(new Error("unavailable"));
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(await screen.findByTestId("search-group-error")).toHaveTextContent(
      "Could not search notes",
    );
    expect(screen.getByText("Dentist visit")).toBeInTheDocument();
  });

  it("has no axe violations with results", async () => {
    mockResults();
    const { container } = renderSearchDialog();
    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });
    await screen.findByText("Dentist visit");

    expect(container.querySelector('[role="listbox"]')).not.toBeNull();
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it("has no axe violations in the empty state", async () => {
    vi.mocked(listDrives).mockResolvedValue([DRIVE] as never);
    vi.mocked(searchLinkableEvents).mockResolvedValue({ events: [], nextCursor: null } as never);
    vi.mocked(searchFiles).mockResolvedValue({ items: [], nextCursor: null } as never);
    mockNoNotes();
    const { container } = renderSearchDialog();
    fireEvent.change(searchFieldOf(), { target: { value: "nothing" } });
    await screen.findByTestId("search-empty-state");

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it("is a modal dialog named Search with a labelled search field", () => {
    renderSearchDialog();

    expect(screen.getByRole("dialog", { name: "Search" })).toBeInTheDocument();
    expect(searchFieldOf()).toBeInTheDocument();
  });

  it("shows the hint and no clear button while the query is empty", () => {
    renderSearchDialog();

    expect(screen.getByTestId("search-dialog-hint")).toHaveTextContent("Search across your family");
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("hides the hint once something is typed and shows the clear button", () => {
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(screen.queryByTestId("search-dialog-hint")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });

  it("empties the query with the clear button and focuses the field again", () => {
    renderSearchDialog();
    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(searchFieldOf()).toHaveValue("");
    expect(searchFieldOf()).toHaveFocus();
    expect(screen.getByTestId("search-dialog-hint")).toBeInTheDocument();
  });

  it("closes the dialog from the close control", () => {
    renderSearchDialog();
    const closeSpy = vi.spyOn(HTMLDialogElement.prototype, "close");

    fireEvent.click(screen.getByRole("button", { name: "ESC to cancel search" }));

    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it("keeps the query out of storage and the address bar", () => {
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const replaceStateSpy = vi.spyOn(window.history, "replaceState");
    const pushStateSpy = vi.spyOn(window.history, "pushState");
    renderSearchDialog();

    fireEvent.change(searchFieldOf(), { target: { value: "dentist" } });

    expect(setItemSpy).not.toHaveBeenCalled();
    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(window.location.search).not.toContain("dentist");
  });
});
