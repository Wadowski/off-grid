// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  CollectionsRail,
  OwnerCollections,
  SharedWithMeState,
} from "../../../../notes/types.js";
import { CollectionsRail as Rail } from "./collections-rail.js";
import type { CollectionsRailProps } from "./types.js";

const READY: OwnerCollections = {
  status: "ready",
  folders: [],
  counts: { all: 4, pinned: 1, archived: 2, todo: 0 },
  trashCount: 3,
};

const buildRail = (overrides: Partial<CollectionsRail> = {}): CollectionsRail => ({
  owners: { personal: READY },
  tags: { status: "ready", tags: [{ tag: "recipes", count: 2 }] as never },
  refreshOwner: vi.fn(async () => undefined),
  refreshTags: vi.fn(async () => undefined),
  ...overrides,
});

const buildShared = (): SharedWithMeState => ({
  status: "ready",
  groups: [],
  refresh: vi.fn(async () => undefined),
  retry: vi.fn(async () => undefined),
});

const renderRail = (props: Partial<CollectionsRailProps> = {}) => {
  const onNewFolder = vi.fn();
  render(
    <MemoryRouter>
      <Rail
        families={[]}
        rail={buildRail()}
        shared={buildShared()}
        selection={{ owner: "personal", folder: "all", noteId: null, tags: [] }}
        onNewFolder={onNewFolder}
        {...props}
      />
    </MemoryRouter>,
  );
  return { onNewFolder };
};

describe("CollectionsRail", () => {
  afterEach(() => {
    cleanup();
  });

  it("lists the personal views with counts, Trash and the shared placeholder", () => {
    renderRail();
    const allNotes = screen.getByTestId("rail-all-notes");
    expect(within(allNotes).getByText("4")).toBeTruthy();
    expect(screen.getByTestId("rail-pinned").textContent).toContain("1");
    expect(screen.getByTestId("rail-archived").textContent).toContain("2");
    expect(screen.getByTestId("rail-trash").textContent).toContain("3");
    expect(screen.getByTestId("rail-shared-empty")).toHaveTextContent(
      "Nothing shared with you yet",
    );
  });

  it("shows the To-do entry with the number of notes with open items across the owners", () => {
    const withTodo = (todo: number): OwnerCollections => ({
      ...READY,
      counts: { ...READY.counts, todo },
    });
    renderRail({
      rail: buildRail({ owners: { personal: withTodo(2), familyA: withTodo(1) } }),
    });

    expect(screen.getByTestId("rail-todo").textContent).toContain("3");
  });

  it("marks the selected smart view as the current page", () => {
    renderRail();
    expect(screen.getByTestId("rail-all-notes").getAttribute("aria-current")).toBe("page");
    expect(screen.getByTestId("rail-pinned").getAttribute("aria-current")).toBeNull();
  });

  it("shows a skeleton while the personal section loads", () => {
    renderRail({ rail: buildRail({ owners: { personal: { ...READY, status: "loading" } } }) });
    expect(screen.getByTestId("rail-skeleton")).toBeTruthy();
    expect(screen.queryByTestId("rail-all-notes")).toBeNull();
  });

  it("shows an error with Retry that reloads the personal section", () => {
    const refreshOwner = vi.fn(async () => undefined);
    renderRail({
      rail: buildRail({ owners: { personal: { ...READY, status: "failed" } }, refreshOwner }),
    });
    expect(screen.getByRole("alert").textContent).toBe("Could not load collections");
    fireEvent.click(screen.getByTestId("rail-retry"));
    expect(refreshOwner).toHaveBeenCalledWith("personal");
  });

  it("opens the new folder dialog from the New Folder button", () => {
    const { onNewFolder } = renderRail();
    fireEvent.click(screen.getByTestId("rail-new-folder"));
    expect(onNewFolder).toHaveBeenCalledOnce();
  });

  it("shows the empty line when the personal section has no folders", () => {
    renderRail();
    expect(screen.getByText("No folders yet")).toBeTruthy();
  });
});

const sharedGroups = [
  {
    sharedByUserId: "user-anna",
    sharedByDisplayName: "Anna",
    notes: [
      {
        id: "note-1",
        title: "Gift ideas",
        excerpt: "",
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
  {
    sharedByUserId: "user-cara",
    sharedByDisplayName: "Cara",
    notes: [
      {
        id: "note-3",
        title: "Garden plan",
        excerpt: "",
        color: null,
        accessType: "view",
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

const personalSelection = { owner: "personal", folder: "all", noteId: null, tags: [] };

describe("Shared with me section in the collections rail", () => {
  it("shows the total note count and one group per sharer with its notes", () => {
    renderRail({ shared: sharedState(), selection: personalSelection });
    const section = screen.getByTestId("rail-shared-with-me");
    expect(within(section).getByText("3 notes")).toBeVisible();
    const annaGroup = within(section).getByRole("list", { name: "Shared by Anna" });
    expect(within(annaGroup).getByRole("link", { name: "Gift ideas" })).toHaveAttribute(
      "href",
      "/notes/shared/user-anna/note-1",
    );
    expect(within(section).getByRole("list", { name: "Shared by Cara" })).toBeVisible();
  });

  it("marks the open shared note as the current page", () => {
    renderRail({
      shared: sharedState(),
      selection: { owner: "shared", folder: "user-anna", noteId: "note-2", tags: [] },
    });
    const section = screen.getByTestId("rail-shared-with-me");
    expect(within(section).getByRole("link", { name: "Shopping" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(section).getByRole("link", { name: "Gift ideas" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("shows the compact empty state when no note is shared", () => {
    renderRail({ shared: sharedState({ groups: [] }), selection: personalSelection });
    const empty = screen.getByTestId("rail-shared-empty");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty).toHaveTextContent("Notes shared with you will appear here.");
    expect(within(empty).queryByRole("button")).toBeNull();
  });

  it("shows the compact empty state in the personal section when there are no folders", () => {
    renderRail();
    expect(screen.getByTestId("rail-personal-empty")).toHaveTextContent("No folders yet");
  });

  it("shows a skeleton while the shared notes load", () => {
    renderRail({
      shared: sharedState({ status: "loading", groups: [] }),
      selection: personalSelection,
    });
    expect(screen.getByTestId("rail-shared-skeleton")).toBeVisible();
  });

  it("shows the error and retries the shared notes when Retry is selected", () => {
    const retry = vi.fn(async () => undefined);
    renderRail({
      shared: sharedState({ status: "failed", groups: [], retry }),
      selection: personalSelection,
    });
    expect(screen.getByTestId("rail-shared-with-me-error")).toHaveTextContent(
      "Could not load shared notes",
    );
    fireEvent.click(screen.getByTestId("rail-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
