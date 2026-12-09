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
  counts: { all: 4, pinned: 1, archived: 2 },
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
    expect(screen.getByTestId("rail-shared-with-me").textContent).toContain(
      "Notes shared with you will appear here.",
    );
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
