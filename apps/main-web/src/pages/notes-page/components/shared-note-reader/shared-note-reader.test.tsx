// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadSharedNote } from "../../../../notes/load-shared-note.js";
import type { NotesOutletContext, SharedWithMeState } from "../../../../notes/types.js";
import { SharedNoteReader } from "./shared-note-reader.js";

vi.mock("../../../../notes/load-shared-note.js", () => ({ loadSharedNote: vi.fn() }));

const sharedGroups = [
  {
    sharedByUserId: "user-anna",
    sharedByDisplayName: "Anna Kowalska",
    notes: [],
  },
];

const noteOf = (access: "view" | "edit") => ({
  id: "note-1",
  title: "Gift ideas",
  content: "Wooden spoon\nSecond line",
  access,
});

const renderReader = (refresh = vi.fn(async () => undefined)) => {
  const shared: SharedWithMeState = {
    status: "ready",
    groups: sharedGroups as never,
    refresh,
    retry: vi.fn(async () => undefined),
  };
  const context = {
    rail: {
      owners: {},
      tags: { status: "ready", tags: [] },
      refreshOwner: vi.fn(),
      refreshTags: vi.fn(),
    },
    families: [],
    shared,
    openNewFolder: vi.fn(),
  } as unknown as NotesOutletContext;
  render(
    <MemoryRouter initialEntries={["/notes/shared/user-anna/note-1"]}>
      <Routes>
        <Route path="/notes" element={<Outlet context={context} />}>
          <Route
            path="shared/:sharerId/:noteId"
            element={<SharedNoteReader sharerId="user-anna" noteId="note-1" />}
          />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  return { refresh };
};

describe("SharedNoteReader", () => {
  beforeEach(() => {
    vi.mocked(loadSharedNote).mockReset();
  });

  afterEach(cleanup);

  it("shows the title, the content, the sharer and the View only label with no editable controls", async () => {
    vi.mocked(loadSharedNote).mockResolvedValue(noteOf("view") as never);
    renderReader();
    const reader = await screen.findByTestId("shared-note-reader");
    expect(within(reader).getByRole("heading", { name: "Gift ideas" })).toBeVisible();
    expect(within(reader).getByText(/Wooden spoon/)).toBeVisible();
    expect(within(reader).getByText("Shared by Anna Kowalska")).toBeVisible();
    expect(within(reader).getByText("View only")).toBeVisible();
    expect(within(reader).queryByRole("textbox")).toBeNull();
    expect(within(reader).queryByRole("button")).toBeNull();
  });

  it("shows the Can edit label for a note shared for editing", async () => {
    vi.mocked(loadSharedNote).mockResolvedValue(noteOf("edit") as never);
    renderReader();
    expect(await screen.findByText("Can edit")).toBeVisible();
  });

  it("shows that the note is no longer shared, links back, and asks the list to refresh", async () => {
    vi.mocked(loadSharedNote).mockRejectedValue(new ApiError(404, "not_found", "missing"));
    const { refresh } = renderReader();
    expect(await screen.findByTestId("shared-note-not-shared")).toHaveTextContent(
      "This note is no longer shared with you.",
    );
    expect(screen.getByTestId("shared-note-back")).toHaveAttribute("href", "/notes/personal/all");
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  });

  it("shows the error and loads the note again when Retry is selected", async () => {
    vi.mocked(loadSharedNote).mockRejectedValueOnce(new Error("down"));
    renderReader();
    expect(await screen.findByTestId("shared-note-error")).toHaveTextContent(
      "Could not load shared notes",
    );
    vi.mocked(loadSharedNote).mockResolvedValueOnce(noteOf("view") as never);
    fireEvent.click(screen.getByTestId("shared-note-retry"));
    expect(await screen.findByText("View only")).toBeVisible();
  });
});
