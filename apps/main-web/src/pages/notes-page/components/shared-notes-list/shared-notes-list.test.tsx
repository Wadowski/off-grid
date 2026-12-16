// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NotesOutletContext, SharedWithMeState } from "../../../../notes/types.js";
import { SharedNotesList } from "./shared-notes-list.js";

const sharedGroups = [
  {
    sharedByUserId: "user-anna",
    sharedByDisplayName: "Anna Kowalska",
    notes: [
      {
        id: "note-1",
        title: "Gift ideas",
        excerpt: "Wooden spoon",
        color: null,
        accessType: "view",
        updatedAt: "2026-10-26T12:00:00Z",
      },
      {
        id: "note-2",
        title: "Shopping",
        excerpt: "",
        color: null,
        accessType: "edit",
        updatedAt: "2026-10-26T12:00:00Z",
      },
    ],
  },
];

const sharedState = (overrides: Partial<SharedWithMeState> = {}): SharedWithMeState => ({
  status: "ready",
  groups: sharedGroups as never,
  refresh: vi.fn(async () => undefined),
  retry: vi.fn(async () => undefined),
  ...overrides,
});

const renderList = (shared: SharedWithMeState, sharerId = "user-anna") => {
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
    <MemoryRouter initialEntries={[`/notes/shared/${sharerId}`]}>
      <Routes>
        <Route path="/notes" element={<Outlet context={context} />}>
          <Route path="shared/:sharerId" element={<SharedNotesList sharerId={sharerId} />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
};

describe("SharedNotesList", () => {
  afterEach(cleanup);

  it("shows the sharer name, the count and one row per note with its access label", () => {
    renderList(sharedState());
    const list = screen.getByTestId("shared-notes-list");
    expect(within(list).getByText("Anna Kowalska")).toBeVisible();
    expect(within(list).getByText("2 notes shared with you")).toBeVisible();
    const rows = within(list).getAllByTestId("shared-note-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute("href", "/notes/shared/user-anna/note-1");
    expect(within(rows[0] as HTMLElement).getByText("View only")).toBeVisible();
    expect(within(rows[1] as HTMLElement).getByText("Can edit")).toBeVisible();
  });

  it("shows the empty state when the sharer shares nothing any more", () => {
    renderList(sharedState({ groups: [] }), "user-gone");
    const empty = screen.getByTestId("shared-notes-empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty).toHaveTextContent("Nothing shared with you yet");
    expect(empty).toHaveTextContent("Notes shared with you will appear here.");
  });

  it("shows a skeleton while the shared notes load", () => {
    renderList(sharedState({ status: "loading", groups: [] }));
    expect(screen.getByTestId("folder-list-skeleton")).toBeVisible();
  });
});
