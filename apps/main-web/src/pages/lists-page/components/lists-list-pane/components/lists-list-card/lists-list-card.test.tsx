// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { ListSummary } from "../../../../../../lists/types.js";
import { ListsListCard } from "./lists-list-card.js";

const list = (overrides: Partial<ListSummary> = {}): ListSummary => ({
  id: "l1" as ListSummary["id"],
  ownerUserId: "u1" as ListSummary["ownerUserId"],
  ownerFamilyId: null,
  title: "Groceries",
  listType: "shopping",
  archived: false,
  deletedAt: null,
  version: 1,
  createdAt: "2026-12-18T10:00:00.000Z" as ListSummary["createdAt"],
  updatedAt: "2026-12-18T11:00:00.000Z" as ListSummary["updatedAt"],
  itemCount: 5,
  checkedCount: 2,
  sharedWithCount: 1,
  mentions: [],
  ...overrides,
});

const renderCard = (item: ListSummary, label: string | null = null, selected = false) =>
  render(
    <MemoryRouter>
      <ul>
        <ListsListCard item={item} label={label} to="/lists/all/l1" selected={selected} />
      </ul>
    </MemoryRouter>,
  );

describe("ListsListCard", () => {
  it("shows the name, type, owner label, item count, progress and the sharing indicator", () => {
    renderCard(list());

    expect(screen.getByTestId("list-card-title")).toHaveTextContent("Groceries");
    expect(screen.getByTestId("list-card-type")).toHaveTextContent("Shopping");
    expect(screen.getByTestId("list-card-label")).toHaveTextContent("Personal");
    expect(screen.getByTestId("list-card-excerpt")).toHaveTextContent("5 items");
    expect(screen.getByTestId("list-card-progress")).toHaveTextContent("2 of 5 done");
    expect(screen.getByTestId("list-card-shared")).toHaveTextContent("Shared");
    expect(screen.getByTestId("list-card-time")).not.toBeEmptyDOMElement();
  });

  it("shows the family name for a family list", () => {
    renderCard(
      list({ ownerUserId: null, ownerFamilyId: "f1" as ListSummary["ownerFamilyId"] }),
      "Kowalski",
    );

    expect(screen.getByTestId("list-card-label")).toHaveTextContent("Kowalski");
  });

  it("shows no progress and no sharing indicator for an unshared list without items", () => {
    renderCard(list({ itemCount: 0, checkedCount: 0, sharedWithCount: 0, listType: "general" }));

    expect(screen.getByTestId("list-card-excerpt")).toHaveTextContent("No items yet");
    expect(screen.queryByTestId("list-card-progress")).toBeNull();
    expect(screen.queryByTestId("list-card-shared")).toBeNull();
    expect(screen.getByTestId("list-card-type")).toHaveTextContent("General");
  });

  it("marks the selected card as current", () => {
    renderCard(list(), null, true);

    expect(screen.getByTestId("list-card")).toHaveAttribute("aria-current", "true");
  });
});
