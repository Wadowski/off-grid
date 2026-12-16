// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SharedWithMeState } from "../../../../notes/types.js";
import { SharedSharersSection } from "./shared-sharers-section.js";

const sharedGroups = [
  {
    sharedByUserId: "user-anna",
    sharedByDisplayName: "Anna Kowalska",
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
];

const sharedState = (overrides: Partial<SharedWithMeState> = {}): SharedWithMeState => ({
  status: "ready",
  groups: sharedGroups as never,
  refresh: vi.fn(async () => undefined),
  retry: vi.fn(async () => undefined),
  ...overrides,
});

const renderSection = (shared: SharedWithMeState) =>
  render(
    <MemoryRouter>
      <SharedSharersSection shared={shared} />
    </MemoryRouter>,
  );

describe("SharedSharersSection", () => {
  afterEach(cleanup);

  it("shows one row per sharer with the initials, the note titles and the count", () => {
    renderSection(sharedState());
    const row = screen.getByTestId("shared-sharer-row");
    expect(row).toHaveAttribute("href", "/notes/shared/user-anna");
    expect(within(row).getByText("Anna Kowalska")).toBeVisible();
    expect(within(row).getByText("Gift ideas, Shopping")).toBeVisible();
    expect(within(row).getByText("2")).toBeVisible();
  });

  it("shows the empty state when nothing is shared", () => {
    renderSection(sharedState({ groups: [] }));
    const empty = screen.getByTestId("folders-empty-shared");
    expect(empty).toHaveAttribute("role", "status");
    expect(empty).toHaveTextContent("Nothing shared with you yet");
    expect(empty).toHaveTextContent("Notes shared with you will appear here.");
  });

  it("shows a skeleton while the shared notes load", () => {
    renderSection(sharedState({ status: "loading", groups: [] }));
    expect(screen.getByTestId("shared-sharers-skeleton")).toBeVisible();
  });

  it("shows an error row and retries when Retry is selected", () => {
    const retry = vi.fn(async () => undefined);
    renderSection(sharedState({ status: "failed", groups: [], retry }));
    expect(screen.getByTestId("shared-sharers-error")).toHaveTextContent(
      "Could not load shared notes",
    );
    fireEvent.click(screen.getByTestId("shared-sharers-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
