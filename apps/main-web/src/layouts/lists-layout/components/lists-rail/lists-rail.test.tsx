// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { ListsRailProps } from "./types.js";
import { ListsRail } from "./lists-rail.js";

const counts = {
  all: 4,
  general: 2,
  shopping: 2,
  personal: 3,
  families: [{ familyId: "f1", count: 1 }],
  trash: 2,
};

const props = (overrides: Partial<ListsRailProps> = {}): ListsRailProps => ({
  families: [{ id: "f1", name: "Kowalski" }],
  rail: { status: "ready", counts, refresh: vi.fn(), retry: vi.fn() },
  shared: {
    status: "ready",
    groups: [
      {
        sharedByUserId: "u1",
        sharedByDisplayName: "Marek Kowalski",
        lists: [
          {
            id: "l1",
            title: "Camping",
            listType: "general",
            archived: false,
            accessType: "view",
            version: 1,
            updatedAt: "2026-12-18T10:00:00.000Z",
          },
        ],
      },
    ],
    refresh: vi.fn(),
    retry: vi.fn(),
  } as unknown as ListsRailProps["shared"],
  selection: { view: "all", listId: null },
  ...overrides,
});

const renderRail = (overrides: Partial<ListsRailProps> = {}) =>
  render(
    <MemoryRouter>
      <ListsRail {...props(overrides)} />
    </MemoryRouter>,
  );

describe("ListsRail", () => {
  it("shows every collection with its count", () => {
    renderRail();

    expect(screen.getByTestId("rail-all")).toHaveTextContent("All lists");
    expect(screen.getByTestId("rail-all")).toHaveTextContent("4");
    expect(screen.getByTestId("rail-general")).toHaveTextContent("2");
    expect(screen.getByTestId("rail-shopping")).toHaveTextContent("Shopping");
    expect(screen.getByTestId("rail-personal")).toHaveTextContent("3");
    expect(screen.getByTestId("rail-family-f1")).toHaveTextContent("Kowalski");
    expect(screen.getByTestId("rail-family-f1")).toHaveTextContent("1");
    expect(screen.getByTestId("rail-trash")).toHaveTextContent("2");
  });

  it("marks the selected collection as current and no other", () => {
    renderRail({ selection: { view: "shopping", listId: null } });

    expect(screen.getByTestId("rail-shopping")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("rail-all")).not.toHaveAttribute("aria-current");
  });

  it("links each collection to its address", () => {
    renderRail();

    expect(screen.getByTestId("rail-general")).toHaveAttribute("href", "/lists/general");
    expect(screen.getByTestId("rail-family-f1")).toHaveAttribute("href", "/lists/family-f1");
    expect(screen.getByTestId("rail-trash")).toHaveAttribute("href", "/lists/trash");
  });

  it("shows the lists shared with the person grouped by the sharer", () => {
    renderRail();

    expect(screen.getByTestId("lists-shared-with-me")).toHaveTextContent("Marek Kowalski");
    expect(screen.getByTestId("lists-shared-link")).toHaveAttribute("href", "/lists/shared-u1/l1");
  });

  it("shows a loading state and an error with a retry", () => {
    const retry = vi.fn();
    const { rerender } = renderRail({
      rail: { status: "loading", counts, refresh: vi.fn(), retry },
    });
    expect(screen.queryByTestId("rail-all")).toBeNull();

    rerender(
      <MemoryRouter>
        <ListsRail {...props({ rail: { status: "failed", counts, refresh: vi.fn(), retry } })} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByTestId("rail-retry"));

    expect(retry).toHaveBeenCalledTimes(1);
  });
});
