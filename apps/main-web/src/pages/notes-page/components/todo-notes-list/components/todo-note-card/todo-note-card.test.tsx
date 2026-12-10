// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NoteListItem } from "../../../../../../notes/types.js";
import { TodoNoteCard } from "./todo-note-card.js";

const card = (overrides: Partial<NoteListItem> = {}): NoteListItem =>
  ({
    id: "note-1",
    title: "Packing",
    excerpt: "",
    tags: [],
    shared: false,
    pinned: false,
    updatedAt: "2026-10-26T12:00:00Z",
    openTodoCount: 4,
    totalTodoCount: 5,
    openTodoItems: [
      { index: 0, text: "Passport" },
      { index: 1, text: "Charger" },
      { index: 2, text: "Adapter" },
    ],
    ...overrides,
  }) as unknown as NoteListItem;

const renderCard = (item: NoteListItem, isPending: (index: number) => boolean = () => false) => {
  const onTick = vi.fn();
  render(
    <MemoryRouter>
      <TodoNoteCard
        item={item}
        label={null}
        to={`/notes/todo/all/${item.id}`}
        phone={false}
        isPending={isPending}
        onTick={onTick}
      />
    </MemoryRouter>,
  );
  return { onTick };
};

describe("TodoNoteCard", () => {
  afterEach(cleanup);

  it("lists the first open items as checkboxes with their accessible names", () => {
    renderCard(card());

    expect(screen.getAllByTestId("todo-item")).toHaveLength(3);
    expect(screen.getByRole("checkbox", { name: 'Mark "Passport" as done' })).toBeTruthy();
  });

  it("shows how many open items are not listed", () => {
    renderCard(card());

    expect(screen.getByTestId("todo-note-more").textContent).toBe("+1 more open items");
  });

  it("ticks the item by its index", () => {
    const { onTick } = renderCard(card());

    screen.getByRole("checkbox", { name: 'Mark "Charger" as done' }).click();

    expect(onTick).toHaveBeenCalledWith(1);
  });

  it("disables an item while its tick is pending", () => {
    renderCard(card(), (index) => index === 0);

    expect(
      (screen.getByRole("checkbox", { name: 'Mark "Passport" as done' }) as HTMLInputElement)
        .disabled,
    ).toBe(true);
  });
});
